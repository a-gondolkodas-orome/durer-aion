import { strategyGames } from 'game/strategy';
import type { Bundle, Registry } from 'problem-bank';
import {
  combinedCompetitionSource,
  combinedProblemSource,
  problemsReferredFrom,
  readBundle,
  validateBundle,
  validatingCompetitionSource,
} from 'problem-bank';
import type { CompetitionConfig, CompetitionId, CompetitionSource, Problem, ProblemId, ProblemSource } from 'schemas';
import { isRecord, validateProblem } from 'schemas';
import { Op, type Transaction } from 'sequelize';
import type { StoredIn } from './competition_view';
import type { TeamsRepository } from './db';
import { CompetitionModel, ProblemModel } from './model';

// The competitions and problems held in the database, beside the ones held in
// code. The models are initialised by `TeamsRepository`, with the rest.

/** A stored problem that breaks the rules, as `databaseProblemSource` finds
 *  it on reading: its message names the problem and lists the validator's
 *  findings. */
export class InvalidStoredProblemError extends Error {
  constructor(readonly problemId: string, readonly errors: string[]) {
    super(`A feladat hibás: ${problemId}\n${errors.map(error => `  - ${error}`).join('\n')}`);
  }
}

/** A `ProblemSource` over the Problems table. A problem that breaks the rules
 *  is an error, so the competition that uses it is refused as an invalid one
 *  is (`validatingCompetitionSource`). */
export function databaseProblemSource(): ProblemSource {
  return {
    async getProblems(ids) {
      const rows = await ProblemModel.findAll({ where: { id: { [Op.in]: [...ids] } } });
      return new Map(rows.map(({ id, body }) => {
        const problem: Problem = { ...body, id };
        const errors = validateProblem(problem);
        if (errors.length > 0) throw new InvalidStoredProblemError(id, errors);
        return [id, problem];
      }));
    },
  };
}

/** A `CompetitionSource` over the Competitions table, validated by the caller
 *  as every source is (`validatingCompetitionSource`). */
export function databaseCompetitionSource(): CompetitionSource {
  return {
    async getCompetition(id) {
      const row = await CompetitionModel.findByPk(id);
      return row === null ? undefined : { ...row.body, id };
    },
    async listCompetitions() {
      const rows = await CompetitionModel.findAll({ order: [['id', 'ASC']] });
      return rows.map(({ id, body }) => ({ ...body, id }));
    },
  };
}

/** `value` as JSON with every object's keys sorted, so two values are the
 *  same exactly when their canonical forms are. */
export function canonical(value: unknown): string {
  return JSON.stringify(value, (_, each: unknown) => isRecord(each) && !Array.isArray(each)
    ? Object.fromEntries(Object.entries(each).sort(([a], [b]) => a.localeCompare(b)))
    : each);
}

/** Where an id is served from, given the code's copy and the database's row. */
export function storedInOf(inCode: object | undefined, row: { id: string, body: object } | null | undefined): StoredIn {
  if (row === null || row === undefined) return inCode === undefined ? 'database' : 'code';
  return inCode === undefined || canonical({ ...row.body, id: row.id }) === canonical(inCode)
    ? 'database' : 'database-overriding-code';
}

/** Where each of the served competitions `ids` is served from. */
export async function competitionsStoredIn(
  ids: readonly CompetitionId[], { competitions }: Pick<ContentSources, 'competitions'>,
): Promise<Map<CompetitionId, StoredIn>> {
  const both = ids.filter(id => competitions.has(id));
  const rows = new Map((both.length === 0 ? [] : await CompetitionModel.findAll({ where: { id: { [Op.in]: both } } }))
    .map(row => [row.id, row]));
  return new Map(ids.map(id => [id, storedInOf(competitions.get(id), rows.get(id))]));
}

/** Where each of the served problems `ids` is served from. */
export async function problemsStoredIn(
  ids: readonly ProblemId[], { problems }: Pick<ContentSources, 'problems'>,
): Promise<Map<ProblemId, StoredIn>> {
  const both = ids.filter(id => problems.has(id));
  const rows = new Map((both.length === 0 ? [] : await ProblemModel.findAll({ where: { id: { [Op.in]: both } } }))
    .map(row => [row.id, row]));
  return new Map(ids.map(id => [id, storedInOf(problems.get(id), rows.get(id))]));
}

/** Every competition, as stored and unvalidated: the database's, and the
 *  code's that the database holds no copy of. What the problem editor and the
 *  picker count the uses of a problem in. */
export async function competitionsAsStored(
  { competitions }: Pick<ContentSources, 'competitions'>, transaction?: Transaction,
): Promise<CompetitionConfig[]> {
  const rows = await CompetitionModel.findAll({ order: [['id', 'ASC']], transaction });
  const stored = new Set(rows.map(({ id }) => id));
  return [
    ...[...competitions.values()].filter(({ id }) => !stored.has(id)),
    ...rows.map(({ id, body }) => ({ ...body, id })),
  ];
}

/** Logs each id that both the code and the database hold, whose database
 *  copy is the one served: as information if it is the code's, as a warning
 *  if it differs, as the Versenyek tab marks it then. Refuses a problem stored
 *  under a competition's id in code, or the other way round, as ids are one
 *  namespace (`validateRegistry`). */
export async function reportIdsInCodeAndDatabase(registry: Pick<Registry, 'competitions' | 'problems'>): Promise<void> {
  const inCode = [...registry.problems.keys(), ...registry.competitions.keys()];
  const byId = { where: { id: { [Op.in]: inCode } }, order: [['id', 'ASC']] as [string, string][] };
  const problems = await ProblemModel.findAll(byId);
  const competitions = await CompetitionModel.findAll(byId);
  const crossed = [
    ...problems.filter(({ id }) => registry.competitions.has(id)),
    ...competitions.filter(({ id }) => registry.problems.has(id)),
  ].map(({ id }) => id).sort();
  if (crossed.length > 0) {
    throw new Error(`Ezek az azonosítók a kódban egy versenyé vagy feladaté, az adatbázisban a másiké: ${crossed.join(', ')}`);
  }
  const report = (kind: string, inCodeOf: ReadonlyMap<string, object>) => (row: { id: string, body: object }) => {
    if (storedInOf(inCodeOf.get(row.id), row) === 'database') {
      console.info(`The database holds the ${kind} ${row.id} as the code does, and serves its copy`);
    } else {
      console.warn(`The database holds the ${kind} ${row.id} differently from the code, and serves its own copy`);
    }
  };
  problems.forEach(report('problem', registry.problems));
  competitions.forEach(report('competition', registry.competitions));
}

/** Where the backend reads competitions and problems from, and which of them
 *  are held in code: an id there is never newly written to the database. */
export type ContentSources = Pick<Registry, 'competitionSource' | 'problemSource' | 'competitions' | 'problems'>;

/** The sources the backend reads competitions and problems through: the
 *  database's and the registry's together, the database's copy of an id both
 *  hold served, the competitions validated as they are read. Creates the
 *  tables if they are missing, and logs an id both hold, so a composition root
 *  calls this before serving anything. */
export async function openContentSources(teams: TeamsRepository, registry: Registry): Promise<ContentSources> {
  await teams.connect();
  await reportIdsInCodeAndDatabase(registry);
  const problemSource = combinedProblemSource([databaseProblemSource(), registry.problemSource]);
  const competitionSource = validatingCompetitionSource(
    combinedCompetitionSource([databaseCompetitionSource(), registry.competitionSource]),
    problemSource,
    strategyGames,
  );
  return { competitionSource, problemSource, competitions: registry.competitions, problems: registry.problems };
}

/** What a bundle import did: every competition and problem written, or none
 *  and the reasons, one Hungarian line each, naming what it is about. */
export interface BundleImportReport {
  written: boolean;
  competitions: string[];
  problems: string[];
  errors: string[];
}

/** Writes every competition and problem of the bundle `value` is to the
 *  database, or, if it is no bundle, or any of it breaks the rules or has an
 *  id the code or the database already holds, none of them.
 *
 *  The problems the bundle builds on are read before the write's transaction
 *  opens: a read outside it would wait for the connection the transaction
 *  holds where the pool has one (test_database.ts). */
export async function importBundle(
  teams: TeamsRepository,
  value: unknown,
  { problemSource, competitions, problems }: ContentSources,
): Promise<BundleImportReport> {
  const refused = (errors: string[]) => ({ written: false, competitions: [], problems: [], errors });
  const read = readBundle(value);
  if ('errors' in read) return refused(read.errors);
  const { bundle } = read;
  const competitionIds = Object.keys(bundle.competitions);
  const problemIds = Object.keys(bundle.problems);
  const sortedIds = [...[...competitionIds].sort(), ...[...problemIds].sort()];
  // What of the bundle the id is first, then what already holds it.
  const clashes = (holders: ReadonlyMap<string, 'competition' | 'problem'>, where: string) =>
    sortedIds.flatMap((id) => {
      const holder = holders.get(id);
      if (holder === undefined) return [];
      const kind = id in bundle.competitions ? 'verseny' : 'feladat';
      return [`${kind} ${id}: ez az azonosító ${where} már egy ${holder === 'competition' ? 'versenyé' : 'feladaté'}`];
    });

  const inCode = new Map([
    ...[...problems.keys()].map(id => [id, 'problem'] as const),
    ...[...competitions.keys()].map(id => [id, 'competition'] as const),
  ]);
  const inCodeClashes = clashes(inCode, 'a kódban');
  if (inCodeClashes.length > 0) return refused(inCodeClashes);
  let referred: Map<string, Problem>;
  try {
    referred = await problemSource.getProblems(problemsReferredFrom(bundle));
  } catch (error) {
    // A relay of the bundle uses a stored problem that no longer keeps the
    // rules: the bundle cannot be played as it is, which is the report's to say.
    if (!(error instanceof InvalidStoredProblemError)) throw error;
    return refused([
      `feladat ${error.problemId}: a csomag ezt a már tárolt feladatot használja, de a tárolt feladat hibás`,
      ...error.errors,
    ]);
  }
  const errors = validateBundle(bundle, referred, strategyGames);
  if (errors.length > 0) return refused(errors);

  return await teams.sequelize.transaction(async (transaction) => {
    const ids = { [Op.in]: sortedIds };
    const inDatabase = new Map([
      ...(await ProblemModel.findAll({ attributes: ['id'], where: { id: ids }, transaction }))
        .map(({ id }) => [id, 'problem'] as const),
      ...(await CompetitionModel.findAll({ attributes: ['id'], where: { id: ids }, transaction }))
        .map(({ id }) => [id, 'competition'] as const),
    ]);
    const inDatabaseClashes = clashes(inDatabase, 'az adatbázisban');
    if (inDatabaseClashes.length > 0) return refused(inDatabaseClashes);
    const rows = <T>(bank: Record<string, T>) => Object.entries(bank).map(([id, body]) => ({ id, body, createdBy: null }));
    await ProblemModel.bulkCreate(rows(bundle.problems), { transaction });
    await CompetitionModel.bulkCreate(rows(bundle.competitions), { transaction });
    return { written: true, competitions: competitionIds, problems: problemIds, errors: [] };
  });
}

/** The bundle of every competition and problem the database holds, as they
 *  are stored, but for a copy identical to the code's: every server's code
 *  holds that too, and the import refuses an id the code holds. The relays'
 *  problems held in code it refers to. Nothing is validated, so that a stored
 *  competition the rules have since come to refuse can still be taken out and
 *  mended; the import validates it. All of it at once, since two bundles that
 *  share a stored problem would clash on import. */
export async function exportBundle({ competitions, problems }: Pick<ContentSources, 'competitions' | 'problems'>): Promise<Bundle> {
  const notAsInCode = (inCode: ReadonlyMap<string, object>) => (row: { id: string, body: object }) =>
    !inCode.has(row.id) || storedInOf(inCode.get(row.id), row) === 'database-overriding-code';
  const competitionRows = (await CompetitionModel.findAll({ order: [['id', 'ASC']] })).filter(notAsInCode(competitions));
  const problemRows = (await ProblemModel.findAll({ order: [['id', 'ASC']] })).filter(notAsInCode(problems));
  return {
    format: 'durer-competitions',
    version: 1,
    competitions: Object.fromEntries(competitionRows.map(({ id, body }) => [id, body])),
    problems: Object.fromEntries(problemRows.map(({ id, body }) => [id, body])),
  };
}
