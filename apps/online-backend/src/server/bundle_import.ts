import { strategyGames } from 'game/strategy';
import { problemsReferredFrom, readBundle, validateBundle } from 'problem-bank';
import type { CompetitionConfig, Problem } from 'schemas';
import { problemImageWarnings } from 'schemas';
import { Op } from 'sequelize';
import { foreignProblemError, foreignProblems, notYoursError, startedTeams, startedWarnings } from './competition_edit';
import type { TeamsRepository } from './db';
import type { ContentSources } from './database_sources';
import { canonical, competitionsAsStored, InvalidStoredProblemError } from './database_sources';
import { CompetitionModel, CompetitionWindowModel, ProblemModel } from './model';
import { missingLanguageErrors, problemStartedWarnings } from './problem_edit';

// Importing a bundle (#813, #822): a competition or problem the database does
// not hold is created, one it holds as the bundle does is left as it is, and
// one it holds differently is overwritten. A dry run says which, and the
// admin page's review shows it before the import is sent again to be written.

/** What the import does with one id of the bundle: creates it, leaves it as it
 *  is, or overwrites `before`, the database's copy. `startedTeams` is how many
 *  teams that copy reaches have started a match, which the warnings follow. */
export interface BundleEntry<T> {
  id: string;
  status: 'new' | 'same' | 'changed';
  before?: T;
  startedTeams: number;
}

/** What an import did, or, in a dry run, would do: written or not, and why
 *  not, one Hungarian line each, and what it does with each id of the bundle,
 *  in id order. The entries are empty where the bundle is refused before the
 *  database is read. */
export interface BundleImportReport {
  written: boolean;
  errors: string[];
  warnings: string[];
  competitions: BundleEntry<CompetitionConfig>[];
  problems: BundleEntry<Problem>[];
}

/** Writes the bundle `value` is to the database, or, if it is no bundle, or
 *  any of it breaks the rules or has an id the code holds, none of it; with
 *  `dryRun`, says what it would do and writes nothing.
 *
 *  An id the code holds stays refused even with the same content: an override
 *  of the code comes about through a deploy, not an import during a round
 *  (#861). An id held in the database is the same one exactly when its stored
 *  body is the bundle's, so importing a bundle twice writes nothing the second
 *  time. One overwritten after teams have started is a warning, as an edit on
 *  its page is (`startedWarnings`, `writeProblem`).
 *
 *  A bundle is the organisers': it overwrites none of someone else's rows,
 *  and its relays name none of someone else's problems (`mayChange`).
 *
 *  The problems the bundle builds on are read before the write's transaction
 *  opens: a read outside it would wait for the connection the transaction
 *  holds where the pool has one (test_database.ts). */
export async function importBundle(
  teams: TeamsRepository,
  value: unknown,
  sources: ContentSources,
  { dryRun }: { dryRun: boolean } = { dryRun: false },
): Promise<BundleImportReport> {
  const refused = (errors: string[]): BundleImportReport =>
    ({ written: false, errors, warnings: [], competitions: [], problems: [] });
  const read = readBundle(value);
  if ('errors' in read) return refused(read.errors);
  const { bundle } = read;
  const competitionIds = Object.keys(bundle.competitions).sort();
  const problemIds = Object.keys(bundle.problems).sort();

  const inCode = [...competitionIds, ...problemIds].flatMap((id) => {
    const holder = sources.problems.has(id) ? 'feladaté' : sources.competitions.has(id) ? 'versenyé' : undefined;
    const kind = id in bundle.competitions ? 'verseny' : 'feladat';
    return holder === undefined ? [] : [`${kind} ${id}: ez az azonosító a kódban már egy ${holder}`];
  });
  if (inCode.length > 0) return refused(inCode);
  const foreign = await foreignProblems(problemsReferredFrom(bundle), null);
  if (foreign.size > 0) return refused([...foreign].sort().map(foreignProblemError));
  let referred: Map<string, Problem>;
  try {
    referred = await sources.problemSource.getProblems(problemsReferredFrom(bundle));
  } catch (error) {
    // A relay of the bundle uses a stored problem that no longer keeps the
    // rules: the bundle cannot be played as it is, which is the report's to say.
    if (!(error instanceof InvalidStoredProblemError)) throw error;
    return refused([
      `feladat ${error.problemId}: a csomag ezt a már tárolt feladatot használja, de a tárolt feladat hibás`,
      ...error.errors,
    ]);
  }
  const invalid = validateBundle(bundle, referred, strategyGames);
  if (invalid.length > 0) return refused(invalid);

  return await teams.sequelize.transaction(async (transaction) => {
    const byId = { where: { id: { [Op.in]: [...competitionIds, ...problemIds] } }, transaction };
    const problemModels = await ProblemModel.findAll(byId);
    const competitionModels = await CompetitionModel.findAll(byId);
    const problemRows = new Map(problemModels.map(row => [row.id, row.body]));
    const competitionRows = new Map(competitionModels.map(row => [row.id, row.body]));
    // Ids are one namespace, as in a bank (`validateRegistry`), and someone
    // else's row is not the bundle's to overwrite.
    const refusedIds = [
      ...competitionIds.filter(id => problemRows.has(id)).map(id => `verseny ${id}: ez az azonosító az adatbázisban már egy feladaté`),
      ...problemIds.filter(id => competitionRows.has(id)).map(id => `feladat ${id}: ez az azonosító az adatbázisban már egy versenyé`),
      ...competitionModels.filter(row => row.createdBy !== null && row.id in bundle.competitions)
        .map(({ id }) => notYoursError('verseny', id)),
      ...problemModels.filter(row => row.createdBy !== null && row.id in bundle.problems)
        .map(({ id }) => notYoursError('feladat', id)),
    ];
    if (refusedIds.length > 0) return refused(refusedIds);
    const status = (stored: object | undefined, body: object) =>
      stored === undefined ? 'new' : canonical(stored) === canonical(body) ? 'same' : 'changed';

    const errors: string[] = [];
    const warnings: string[] = [];
    const competitions: BundleEntry<CompetitionConfig>[] = [];
    for (const id of competitionIds) {
      const stored = competitionRows.get(id);
      const entry = status(stored, bundle.competitions[id]);
      if (stored === undefined || entry !== 'changed') {
        competitions.push({ id, status: entry, startedTeams: 0 });
        continue;
      }
      const before: CompetitionConfig = { ...stored, id };
      const started = await startedTeams(id, transaction);
      warnings.push(...startedWarnings(before, { ...bundle.competitions[id], id }, started)
        .map(warning => `verseny ${id}: ${warning}`));
      competitions.push({ id, status: entry, before, startedTeams: started });
    }

    // What uses a problem now, and what will once the bundle's competitions
    // are written, every one as stored, so a refused one counts too.
    const usesOf = (all: CompetitionConfig[], problemId: string) =>
      all.filter(({ relay }) => relay?.problems.some(each => each.problemId === problemId));
    const storedNow = await competitionsAsStored(sources, transaction);
    const keptBeside = storedNow.filter(({ id }) => !(id in bundle.competitions));
    const problems: BundleEntry<Problem>[] = [];
    for (const id of problemIds) {
      const stored = problemRows.get(id);
      const after: Problem = { ...bundle.problems[id], id };
      const entry = status(stored, bundle.problems[id]);
      if (entry !== 'same') warnings.push(...problemImageWarnings(after));
      if (stored === undefined || entry !== 'changed') {
        problems.push({ id, status: entry, startedTeams: 0 });
        continue;
      }
      const before: Problem = { ...stored, id };
      const using = usesOf(storedNow, id);
      const started = using.length === 0 ? 0 : await startedTeams(using.map(each => each.id), transaction);
      // The bundle's own competitions were checked against it by `validateBundle`.
      errors.push(...missingLanguageErrors(after, usesOf(keptBeside, id)));
      warnings.push(...problemStartedWarnings(before, after, started).map(warning => `feladat ${id}: ${warning}`));
      problems.push({ id, status: entry, before, startedTeams: started });
    }

    const report = (written: boolean) => ({ written, errors, warnings, competitions, problems });
    if (errors.length > 0 || dryRun) return report(false);
    const ofStatus = (entries: { id: string, status: string }[], wanted: string) =>
      entries.filter(({ status }) => status === wanted).map(({ id }) => id);
    await ProblemModel.bulkCreate(ofStatus(problems, 'new').map(id => ({ id, body: bundle.problems[id], createdBy: null })),
      { transaction });
    for (const id of ofStatus(problems, 'changed')) {
      await ProblemModel.update({ body: bundle.problems[id] }, { where: { id }, transaction });
    }
    await CompetitionModel.bulkCreate(
      ofStatus(competitions, 'new').map(id => ({ id, body: bundle.competitions[id], createdBy: null })), { transaction });
    for (const id of ofStatus(competitions, 'changed')) {
      await CompetitionModel.update({ body: bundle.competitions[id] }, { where: { id }, transaction });
    }
    // A written competition's window is the one its body gives, as on its edit page.
    const written = competitions.filter(({ status }) => status !== 'same').map(({ id }) => id);
    if (written.length > 0) await CompetitionWindowModel.destroy({ where: { competitionId: written }, transaction });
    return report(true);
  });
}
