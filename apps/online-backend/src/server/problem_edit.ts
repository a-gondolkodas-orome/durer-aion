import type { CompetitionConfig, Language, Problem } from 'schemas';
import { answerRangeErrors, isRecord, problemImageWarnings, problemShapeErrors, validateProblem } from 'schemas';
import type { Transaction } from 'sequelize';
import { type DeleteReport, mayChange, notYoursError, startedTeams, takenInDatabase, type WriteOptions } from './competition_edit';
import { type ProblemUse, problemUses } from './competition_view';
import type { TeamsRepository } from './db';
import type { ContentSources } from './database_sources';
import { archivedError, canonical, competitionsAsStored, servedRow, storedInOf } from './database_sources';
import type { StoredIn } from './competition_view';
import { CompetitionModel, ProblemModel } from './model';
import { hiddenCompetitions } from './problem_search';
import type { ProblemOwner } from './problem_search';

// Changing one problem on its admin page. The change reaches every relay
// using it, for the matches started after it (`relaySetup`).

type Sources = Pick<ContentSources, 'problems' | 'competitions' | 'archived'>;

export interface AdminProblemView {
  problem: Problem;
  storedIn: StoredIn;
  /** The code's copy, where the database holds one of the same id, which is
   *  the one served: the same or not. Told to the organisers only. */
  inCode?: Problem;
  uses: ProblemUse[];
  /** How many teams of the competitions using the problem have started a
   *  match, which an edit warns about. */
  startedTeams: number;
  /** Whose the problem is, told to a writer other than the organisers only. */
  owner?: ProblemOwner;
}

export interface ProblemWriteReport extends Pick<AdminProblemView, 'uses' | 'startedTeams'> {
  written: boolean;
  errors: string[];
  warnings: string[];
}

const LANGUAGE_NAMES: Record<Language, string> = { hu: 'magyar', en: 'angol' };

/** The problem and what uses it, everything as stored, unvalidated: a
 *  problem the rules have come to refuse can be mended, and the competitions
 *  using it, which the source would leave out, still count. */
async function readStored(problemId: string, sources: Sources, transaction?: Transaction) {
  // The database's copy of an id the code holds too is the one served.
  const row = servedRow(sources, await ProblemModel.findByPk(problemId, { transaction }));
  const problem = row === null ? sources.problems.get(problemId) : { ...row.body, id: problemId };
  if (problem === undefined) return undefined;
  const using = (await competitionsAsStored(sources, transaction))
    .filter(({ relay }) => relay?.problems.some(each => each.problemId === problemId));
  return {
    problem,
    /** Who wrote it, a problem held in code being the organisers'. */
    owner: row?.createdBy ?? null,
    storedIn: sources.archived.has(problemId) ? 'archive' as const : storedInOf(sources.problems.get(problemId), row),
    inCode: row === null ? undefined : sources.problems.get(problemId),
    using,
    uses: problemUses(using).get(problemId) ?? [],
    startedTeams: using.length === 0 ? 0 : await startedTeams(using.map(({ id }) => id), transaction),
  };
}

/** The problem as its editor opens it. `viewer` is who opens it, null for the
 *  organisers; any other opens its own and the organisers' alone, the rest
 *  being answered as no one's, and is told whose it is, the uses its own
 *  competitions and the organisers' make (`searchProblems`), and the teams
 *  started in its own, which a change of its would reach. */
export async function adminProblemView(
  problemId: string, sources: Sources, viewer: string | null,
): Promise<AdminProblemView | undefined> {
  const stored = await readStored(problemId, sources);
  if (stored === undefined) return undefined;
  if (viewer === null) {
    const { problem, storedIn, inCode, uses, startedTeams } = stored;
    return { problem, storedIn, inCode, uses, startedTeams };
  }
  if (stored.owner !== null && stored.owner !== viewer) return undefined;
  const own = new Set((await CompetitionModel.findAll({ attributes: ['id'], where: { createdBy: viewer } })).map(({ id }) => id));
  const using = stored.using.filter(({ id }) => own.has(id));
  const hidden = await hiddenCompetitions(viewer);
  return {
    problem: stored.problem,
    storedIn: stored.storedIn,
    uses: stored.uses.filter(({ competitionId }) => !hidden.has(competitionId)),
    startedTeams: using.length === 0 ? 0 : await startedTeams(using.map(({ id }) => id)),
    owner: stored.owner === viewer ? 'own' : 'organisers',
  };
}

/** One line for each of the competitions `using` the problem that it would
 *  leave with no text in any of its languages. */
export function missingLanguageErrors(problem: Problem, using: readonly CompetitionConfig[]): string[] {
  return using.filter(({ languages }) => !languages.some(language => problem.content[language] !== undefined))
    .map(({ id, languages }) => `feladat ${problem.id}: nem maradna szövege a verseny nyelvén `
      + `(${languages.map(each => LANGUAGE_NAMES[each]).join(', ')}): ${id}`);
}

/** What a change of the problem means once `started` teams of the
 *  competitions using it have started a match: a warning, not a refusal,
 *  for the reason `writeProblem` gives. */
export function problemStartedWarnings(before: Problem, after: Problem, started: number): string[] {
  if (started === 0) return [];
  return [
    `${started} résztvevő már elindított meccset egy versenyben, amely ezt a feladatot használja: `
      + 'a futó meccsek a régi változattal mennek tovább, a javítás az ezután indulókra érvényes.',
    ...after.answer === before.answer ? [] : [`A válasz változik (${before.answer} → ${after.answer}): a már indult `
      + 'résztvevők a régi válaszra, az ezután indulók az újra kapnak pontot.'],
  ];
}

/** What saving `after` means where the code holds the id as `inCode`: a
 *  warning that the fix is this server's alone, until it is in code too. */
function overridingCodeWarnings(after: Problem, inCode: Problem | undefined): string[] {
  if (inCode === undefined || canonical(after) === canonical(inCode)) return [];
  return ['A kódban ettől eltérő változat van. A javítás csak ennek a szervernek az adatbázisába kerül: vezesd át a kódba is, '
    + 'különben az adatbázis törlésekor elvész, és a gyakorló oldalakra nem jut el.'];
}

/** Replaces a problem with the one `value` holds, as `{ problem }`,
 *  unless it breaks the rules or leaves a competition using it with no text
 *  in its languages; with `dryRun`, writes nothing. Undefined for an id no
 *  one holds. A started relay match holds its problems, answers included, in
 *  its setup data (`relaySetup`), so a change once teams have started is a
 *  warning, not a refusal: the teams may be testers, and the count says.
 *  Only its writer changes one (`mayChange`).
 *
 *  One held in code alone gets a copy in the database, which is served in its
 *  place from then on, until the copy is deleted (`deleteProblem`). An
 *  archived one is not changed. */
export async function writeProblem(
  teams: TeamsRepository, problemId: string, value: unknown, sources: Sources,
  { dryRun, createdBy }: WriteOptions,
): Promise<ProblemWriteReport | undefined> {
  return await teams.sequelize.transaction(async (transaction) => {
    const stored = await readStored(problemId, sources, transaction);
    if (stored === undefined) return undefined;
    const { uses, startedTeams: started } = stored;
    const report = (errors: string[], warnings: string[] = [], written = false) =>
      ({ written, errors, warnings, startedTeams: started, uses });
    if (!mayChange(stored.owner, createdBy)) {
      return createdBy === null ? report([notYoursError('feladat', problemId)]) : undefined;
    }
    if (stored.storedIn === 'archive') return report([archivedError('feladat', problemId)]);

    const read = readProblemBody(problemId, value);
    if ('errors' in read) return report(read.errors);
    const after = read.problem;
    const errors = [...validateProblem(after), ...answerRangeErrors(after), ...missingLanguageErrors(after, stored.using)];
    const warnings = [
      ...overridingCodeWarnings(after, sources.problems.get(problemId)),
      ...problemImageWarnings(after), ...problemStartedWarnings(stored.problem, after, started),
    ];
    if (errors.length > 0 || dryRun) return report(errors, warnings);
    const { id, ...body } = after;
    // An upsert, as another organiser may have saved the first copy meanwhile.
    if (stored.storedIn === 'code') await ProblemModel.upsert({ id, body, createdBy }, { transaction });
    else await ProblemModel.update({ body }, { where: { id }, transaction });
    return report([], warnings, true);
  });
}

/** Creates the problem `value` holds, as `{ problem }`, in the database, used
 *  by no relay yet; or, if it breaks the rules or its id is taken, does not.
 *  With `dryRun`, says what it would do and writes nothing. A problem a relay
 *  brings is written with it instead (`createCompetition`). */
export async function createProblem(
  teams: TeamsRepository, value: unknown, sources: Sources, { dryRun, createdBy }: WriteOptions,
): Promise<ProblemWriteReport> {
  const report = (errors: string[], warnings: string[] = [], written = false) =>
    ({ written, errors, warnings, startedTeams: 0, uses: [] });
  const problemId = isRecord(value) && isRecord(value.problem) ? value.problem.id : undefined;
  if (typeof problemId !== 'string') return report(['A kérésben a feladat azonosítója nem szöveg.']);
  const read = readProblemBody(problemId, value);
  if ('errors' in read) return report(read.errors);
  const { problem } = read;
  const errors = [
    ...validateProblem(problem), ...answerRangeErrors(problem),
    ...sources.problems.has(problemId) || sources.competitions.has(problemId)
      ? [`feladat ${problemId}: ez az azonosító a kódban már egy ${sources.problems.has(problemId) ? 'feladaté' : 'versenyé'}`] : [],
  ];
  return await teams.sequelize.transaction(async (transaction) => {
    const allErrors = [...errors, ...await takenInDatabase('feladat', [problemId], transaction)];
    const warnings = problemImageWarnings(problem);
    if (allErrors.length > 0 || dryRun) return report(allErrors, warnings);
    const { id, ...body } = problem;
    await ProblemModel.create({ id, body, createdBy }, { transaction });
    return report([], warnings, true);
  });
}

/** Deletes the database problem `problemId` unless a relay uses it; with
 *  `dryRun`, says what it would do and deletes nothing. Undefined for an id
 *  no one holds. A relay drops a problem in its own editor
 *  (`writeCompetition`), which leaves the problem stored.
 *
 *  Of an id the code holds too, the database's copy is deleted, so the
 *  code's is served again: a revert, which the relays using it keep a problem
 *  through, unless the code's copy leaves one with no text in its languages.
 *  One held in code alone, or archived, is not deleted. Only its writer deletes one
 *  (`mayChange`). */
export async function deleteProblem(
  teams: TeamsRepository, problemId: string, sources: Sources, { dryRun, createdBy }: WriteOptions,
): Promise<DeleteReport | undefined> {
  return await teams.sequelize.transaction(async (transaction) => {
    const stored = await readStored(problemId, sources, transaction);
    if (stored === undefined) return undefined;
    if (!mayChange(stored.owner, createdBy)) {
      return createdBy === null ? { deleted: false, errors: [notYoursError('feladat', problemId)] } : undefined;
    }
    const where = `feladat ${problemId}`;
    const inCode = sources.problems.get(problemId);
    const errors = stored.storedIn === 'archive' ? [archivedError('feladat', problemId)]
      : stored.storedIn === 'code' ? [`${where}: a kódban tárolt feladat nem törölhető`]
      : inCode !== undefined ? missingLanguageErrors(inCode, stored.using)
        : stored.using.length === 0 ? []
          : [`${where}: ezek a versenyek használják, így nem törölhető: ${stored.using.map(({ id }) => id).join(', ')}`];
    if (errors.length > 0 || dryRun) return { deleted: false, errors };
    await ProblemModel.destroy({ where: { id: problemId }, transaction });
    return { deleted: true, errors: [] };
  });
}

function readProblemBody(problemId: string, value: unknown): { problem: Problem } | { errors: string[] } {
  if (!isRecord(value) || !isRecord(value.problem)) return { errors: ['A kérés nem egy { problem } objektum.'] };
  const { id, ...body } = value.problem;
  if (id !== problemId) {
    return { errors: [`feladat ${problemId}: az azonosító nem változhat (a kérésben: ${String(id)})`] };
  }
  const errors = problemShapeErrors(problemId, body);
  return errors.length > 0 ? { errors } : { problem: { ...(body as Omit<Problem, 'id'>), id: problemId } };
}
