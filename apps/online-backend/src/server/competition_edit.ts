import { strategyGames } from 'game/strategy';
import type { CompetitionConfig, Language, Problem } from 'schemas';
import {
  competitionShapeErrors, isRecord, problemImageWarnings, problemShapeErrors, validateCompetition, validateProblem,
  validateStartWindow,
} from 'schemas';
import { Op, type Transaction } from 'sequelize';
import type { TeamsRepository } from './db';
import type { ContentSources } from './database_sources';
import { canonical, InvalidStoredProblemError } from './database_sources';
import { CompetitionModel, CompetitionWindowModel, ProblemModel, TeamModel } from './model';

// Creating and changing a competition on its admin page: the body is the
// competition whole, with the new problems its relay brings. A new one is
// written to the database, and one held there is replaced by it, once it
// keeps the rules, the new problems with it; of one held in code only the
// start window changes.

/** What an edit did, or, in a dry run, would do: written or not, and why not,
 *  one Hungarian line each. `startedTeams` is how many teams of the
 *  competition have started a match, which the warnings follow. */
export interface CompetitionWriteReport {
  written: boolean;
  errors: string[];
  warnings: string[];
  startedTeams: number;
}

/** How a competition is written: `dryRun` writes nothing and answers what
 *  would happen; `createdBy` is the author the rows it creates are stored
 *  with (`entityAttributes`), null for the organisers. */
export interface WriteOptions {
  dryRun: boolean;
  createdBy?: string | null;
}

const LANGUAGE_NAMES: Record<Language, string> = { hu: 'A magyar', en: 'Az angol' };

// Field by field: the database stores the body as JSONB, which orders an
// object's keys its own way.
const relayEntries = (relay: CompetitionConfig['relay']) =>
  (relay?.problems ?? []).map(({ problemId, points }) => `${problemId}:${points}`).join(',');
const sameWindow = (before: CompetitionConfig['startWindow'], after: CompetitionConfig['startWindow']) =>
  before?.opensAt === after?.opensAt && before?.closesAt === after?.closesAt;

/** What the edit means for the `startedTeams` teams that have started a
 *  match, as warnings rather than refusals: the teams may be testers, whose
 *  matches nothing depends on, and the count tells the organiser which. A
 *  started match keeps the setup it was created with (`games.ts`), so nothing
 *  stored breaks; what changes reaches the matches started after it, and the
 *  warnings say where that makes teams of one round play different rounds. */
export function startedWarnings(before: CompetitionConfig, after: CompetitionConfig, startedTeams: number): string[] {
  if (startedTeams === 0) return [];
  const warnings = [`${startedTeams} csapat már elindított meccset ebben a versenyben: a futó meccsek a régi `
    + 'beállításokkal mennek tovább, a változás az ezután indulókra érvényes.'];
  for (const language of before.languages.filter(each => !after.languages.includes(each))) {
    warnings.push(`${LANGUAGE_NAMES[language]} nyelv kikerül: aki ezt választotta, a verseny másik nyelvén látja.`);
  }
  for (const [match, name] of [['relay', 'A váltó'], ['strategy', 'A stratégiás játék']] as const) {
    if (before[match] !== undefined && after[match] === undefined) {
      warnings.push(`${name} kikerül: az ezután indulók már nem kapják meg, a már elindított meccsek megmaradnak.`);
    }
    if (before[match] === undefined && after[match] !== undefined) {
      warnings.push(`${name} bekerül: a már végzett csapatok is elindíthatják.`);
    }
  }
  if (before.strategy !== undefined && after.strategy !== undefined && before.strategy.gameId !== after.strategy.gameId) {
    warnings.push(`A stratégiás játék változik (${before.strategy.gameId} → ${after.strategy.gameId}): `
      + 'az ezután indulók már az újat játsszák, a már indultak a régit.');
  }
  for (const [match, name] of [['relay', 'A váltó'], ['strategy', 'A stratégiás játék']] as const) {
    const [was, is] = [before[match]?.durationMinutes, after[match]?.durationMinutes];
    if (was !== undefined && is !== undefined && was !== is) {
      warnings.push(`${name} hossza változik (${was} → ${is} perc): a már indultak a régi idővel játszanak.`);
    }
  }
  if (before.relay !== undefined && after.relay !== undefined && relayEntries(before.relay) !== relayEntries(after.relay)) {
    warnings.push('A váltó feladatai, sorrendjük vagy pontjuk változik: az ezután indulók más feladatsort kapnak, '
      + 'mint a már indultak, így pontjaik nem összevethetők.');
  }
  return warnings;
}

/** How many teams of the competitions have started either match. */
export async function startedTeams(competitionIds: string | string[], transaction?: Transaction): Promise<number> {
  return await TeamModel.count({
    where: {
      competitionId: competitionIds,
      [Op.or]: [{ relayMatchID: { [Op.ne]: null } }, { strategyMatchID: { [Op.ne]: null } }],
    },
    transaction,
  });
}

/** Replaces the competition `competitionId` with the one `value` holds, as
 *  `{ competition, problems? }`, or, if it breaks the rules, does not;
 *  with `dryRun`, says what it would do and writes nothing. Undefined for
 *  an id no one holds.
 *
 *  `problems` are new ones, which the relay uses and nothing holds yet: a
 *  problem added in the relay's editor, or a copy of a shared one. They are
 *  written in the same transaction, or not at all. A problem already held is
 *  changed in its own editor (`writeProblem`), never here.
 *
 *  One held in the database is replaced whole, and its window is the one the
 *  body gives: a window set for it apart, by an earlier admin page, is
 *  dropped. One held in code changes only with a deploy, its start window
 *  aside, which is stored apart from it (`setCompetitionWindow`); its own
 *  window given back takes that one away.
 *
 *  A stored competition is read as it is, unvalidated, so one the rules have
 *  since come to refuse can be mended here.
 *
 *  `sources.problemSource` is what the relay may name besides its new
 *  problems (`contentErrors`). */
export async function writeCompetition(
  teams: TeamsRepository,
  competitionId: string,
  value: unknown,
  sources: Pick<ContentSources, 'problemSource' | 'competitions' | 'problems'>,
  { dryRun, createdBy = null }: WriteOptions,
): Promise<CompetitionWriteReport | undefined> {
  // The database's copy of an id the code holds too is the one served, so the
  // one changed.
  const row = await CompetitionModel.findByPk(competitionId);
  const inCode = row === null ? sources.competitions.get(competitionId) : undefined;
  const before: CompetitionConfig | undefined = inCode ?? (row === null ? undefined : { ...row.body, id: competitionId });
  if (before === undefined) return undefined;
  const report = (errors: string[], warnings: string[], started: number, written = false) =>
    ({ written, errors, warnings, startedTeams: started });

  const shape = readCompetitionBody(competitionId, value);
  if ('errors' in shape) return report(shape.errors, [], await startedTeams(competitionId));
  const after = shape.competition;
  const newProblems = shape.problems;

  if (inCode !== undefined) {
    const where = `verseny ${competitionId}`;
    const errors = [
      ...newProblems.length === 0 ? [] : [`${where}: a kódban tárolt verseny váltójához nem adható új feladat`],
      ...canonical({ ...inCode, startWindow: undefined }) === canonical({ ...after, startWindow: undefined }) ? []
        : [`${where}: a kódban tárolt versenynek csak az indítási ablaka változhat, a többi csak telepítéssel`],
      ...after.startWindow === undefined
        ? inCode.startWindow === undefined ? [] : [`${where}: a kódban tárolt verseny indítási ablaka nem hagyható üresen`]
        : validateStartWindow(after.startWindow).map(error => `${where}: ${error}`),
    ];
    const started = await startedTeams(competitionId);
    if (errors.length > 0 || dryRun) return report(errors, [], started);
    await teams.setCompetitionWindow(competitionId,
      sameWindow(inCode.startWindow, after.startWindow) ? null : after.startWindow ?? null);
    return report([], [], started, true);
  }

  const errors = await contentErrors(after, newProblems, sources);

  return await teams.sequelize.transaction(async (transaction) => {
    const started = await startedTeams(competitionId, transaction);
    const allErrors = [...errors, ...await takenInDatabase('feladat', newProblems.map(({ id }) => id), transaction)];
    const warnings = [...startedWarnings(before, after, started), ...newProblems.flatMap(problemImageWarnings)];
    if (allErrors.length > 0 || dryRun) return report(allErrors, warnings, started);
    const { id, ...body } = after;
    await ProblemModel.bulkCreate(newProblems.map(({ id, ...problem }) => ({ id, body: problem, createdBy })),
      { transaction });
    await CompetitionModel.update({ body }, { where: { id }, transaction });
    await CompetitionWindowModel.destroy({ where: { competitionId: id }, transaction });
    return report([], warnings, started, true);
  });
}

/** What keeps `competition` and the new problems its relay brings from being
 *  written, the database aside: the rules, a new problem the relay does not
 *  use, and an id the code holds. The problems are read before a transaction
 *  opens, for the reason `importBundle` gives.
 *
 *  The relay may name only what `problemSource` serves, and a problem it does
 *  not is refused as one that does not exist: a narrower source than the
 *  server's is how a caller limits which problems a competition may use. */
async function contentErrors(
  competition: CompetitionConfig,
  newProblems: Problem[],
  { problemSource, competitions, problems: problemsInCode }: Pick<ContentSources, 'problemSource' | 'competitions' | 'problems'>,
): Promise<string[]> {
  const newIds = new Set(newProblems.map(({ id }) => id));
  const used = new Set(competition.relay?.problems.map(({ problemId }) => problemId) ?? []);
  const errors: string[] = [
    ...newProblems.flatMap(validateProblem),
    ...newProblems.filter(({ id }) => !used.has(id)).map(({ id }) => `feladat ${id}: új feladat, de a váltó nem használja`),
    ...newProblems.filter(({ id }) => problemsInCode.has(id) || competitions.has(id)).map(({ id }) =>
      `feladat ${id}: ez az azonosító a kódban már egy ${problemsInCode.has(id) ? 'feladaté' : 'versenyé'}`),
  ];
  try {
    const problems = new Map([
      ...await problemSource.getProblems([...used].filter(id => !newIds.has(id))),
      ...newProblems.map(problem => [problem.id, problem] as const),
    ]);
    return [...errors,
      ...validateCompetition(competition, { problems, strategyGames: new Map(Object.entries(strategyGames)) })];
  } catch (error) {
    if (!(error instanceof InvalidStoredProblemError)) throw error;
    return [...errors,
      `feladat ${error.problemId}: a váltó ezt a tárolt feladatot használja, de a tárolt feladat hibás`, ...error.errors];
  }
}

/** One line for each of `ids` the database already holds, as a problem or a
 *  competition: ids are one namespace, as in a bundle (`importBundle`). */
async function takenInDatabase(kind: 'verseny' | 'feladat', ids: string[], transaction: Transaction): Promise<string[]> {
  if (ids.length === 0) return [];
  const byId = { attributes: ['id'], where: { id: ids }, order: [['id', 'ASC']] as [string, string][], transaction };
  return [
    ...(await ProblemModel.findAll(byId)).map(({ id }) => `${kind} ${id}: ez az azonosító az adatbázisban már egy feladaté`),
    ...(await CompetitionModel.findAll(byId)).map(({ id }) => `${kind} ${id}: ez az azonosító az adatbázisban már egy versenyé`),
  ];
}

/** Creates the competition `value` holds, as `{ competition, problems? }`,
 *  with the new problems its relay brings, in the database; or, if it breaks
 *  the rules or its id or a problem's is taken, does not. With `dryRun`, says
 *  what it would do and writes nothing. No team can have started one yet, so
 *  no warning counts started teams. `sources.problemSource` is what the relay
 *  may name besides its new problems (`contentErrors`). */
export async function createCompetition(
  teams: TeamsRepository,
  value: unknown,
  sources: Pick<ContentSources, 'problemSource' | 'competitions' | 'problems'>,
  { dryRun, createdBy = null }: WriteOptions,
): Promise<CompetitionWriteReport> {
  const report = (errors: string[], warnings: string[], written = false) => ({ written, errors, warnings, startedTeams: 0 });
  const id = isRecord(value) && isRecord(value.competition) ? value.competition.id : undefined;
  if (typeof id !== 'string') return report(['A kérésben a verseny azonosítója nem szöveg.'], []);
  const shape = readCompetitionBody(id, value);
  if ('errors' in shape) return report(shape.errors, []);
  const { competition, problems: newProblems } = shape;
  const errors = [
    ...sources.competitions.has(id) || sources.problems.has(id)
      ? [`verseny ${id}: ez az azonosító a kódban már egy ${sources.competitions.has(id) ? 'versenyé' : 'feladaté'}`] : [],
    ...newProblems.some(problem => problem.id === id) ? [`verseny ${id}: egy új feladat is ezt az azonosítót kapná`] : [],
    ...await contentErrors(competition, newProblems, sources),
  ];
  return await teams.sequelize.transaction(async (transaction) => {
    const allErrors = [
      ...errors,
      ...await takenInDatabase('verseny', [id], transaction),
      ...await takenInDatabase('feladat', newProblems.map(problem => problem.id), transaction),
    ];
    const warnings = newProblems.flatMap(problemImageWarnings);
    if (allErrors.length > 0 || dryRun) return report(allErrors, warnings);
    const { id: competitionId, ...body } = competition;
    await ProblemModel.bulkCreate(newProblems.map(({ id: problemId, ...problem }) => ({ id: problemId, body: problem, createdBy })),
      { transaction });
    await CompetitionModel.create({ id: competitionId, body, createdBy }, { transaction });
    return report([], warnings, true);
  });
}

/** The competition `{ competition, problems? }` holds, checked for its shape
 *  and for keeping the id it is stored under, and the new problems, checked
 *  for theirs. */
function readCompetitionBody(competitionId: string, value: unknown):
  { competition: CompetitionConfig, problems: Problem[] } | { errors: string[] } {
  if (!isRecord(value) || !isRecord(value.competition)
    || !(value.problems === undefined || (Array.isArray(value.problems) && value.problems.every(isRecord)))) {
    return { errors: ['A kérés nem egy { competition, problems } objektum.'] };
  }
  const { id, ...body } = value.competition;
  if (id !== competitionId) {
    return { errors: [`verseny ${competitionId}: az azonosító nem változhat (a kérésben: ${String(id)})`] };
  }
  const problems = value.problems ?? [];
  const errors = [
    ...competitionShapeErrors(competitionId, body),
    ...problems.flatMap(({ id: problemId, ...problem }) => typeof problemId === 'string'
      ? problemShapeErrors(problemId, problem) : [`feladat ${String(problemId)}: az azonosítója nem szöveg`]),
  ];
  const ids = problems.map(({ id: problemId }) => problemId);
  errors.push(...[...new Set(ids.filter((each, index) => ids.indexOf(each) !== index))]
    .map(each => `feladat ${String(each)}: kétszer is szerepel az új feladatok között`));
  if (errors.length > 0) return { errors };
  return {
    competition: { ...(body as Omit<CompetitionConfig, 'id'>), id: competitionId },
    problems: problems as unknown as Problem[],
  };
}

/** What a delete did, or, in a dry run, would do: deleted or not, and why
 *  not, one Hungarian line each. */
export interface DeleteReport {
  deleted: boolean;
  errors: string[];
}

/** Deletes the database competition `competitionId`, with any window set
 *  apart for it, unless a team is imported into it; with `dryRun`, says what
 *  it would do and deletes nothing. Undefined for an id no one holds. Its
 *  relay's problems stay: one no relay uses any more is deleted on its own
 *  (`deleteProblem`).
 *
 *  Of an id the code holds too, the database's copy is deleted, so the
 *  code's is served again, as it stands in code: a revert, which the teams
 *  imported into it keep a competition through. One held in code alone is
 *  not deleted. */
export async function deleteCompetition(
  teams: TeamsRepository,
  competitionId: string,
  sources: Pick<ContentSources, 'competitions'>,
  { dryRun }: { dryRun: boolean },
): Promise<DeleteReport | undefined> {
  return await teams.sequelize.transaction(async (transaction) => {
    const row = await CompetitionModel.findByPk(competitionId, { transaction });
    const inCode = sources.competitions.has(competitionId);
    if (row === null && !inCode) return undefined;
    const where = `verseny ${competitionId}`;
    const imported = inCode ? 0 : await TeamModel.count({ where: { competitionId }, transaction });
    const errors = [
      ...row === null ? [`${where}: a kódban tárolt verseny nem törölhető`] : [],
      ...imported === 0 ? [] : [`${where}: ${imported} csapat van importálva ebbe a versenybe, így nem törölhető`],
    ];
    if (errors.length > 0 || dryRun) return { deleted: false, errors };
    await CompetitionModel.destroy({ where: { id: competitionId }, transaction });
    await CompetitionWindowModel.destroy({ where: { competitionId }, transaction });
    return { deleted: true, errors: [] };
  });
}
