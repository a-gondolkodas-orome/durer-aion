import { strategyGames } from 'game/strategy';
import type { Bundle, Registry } from 'problem-bank';
import {
  combinedCompetitionSource, combinedProblemSource, inCodeCompetitionSource, inCodeProblemSource, only, validatingCompetitionSource,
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

/** The competitions of `source` that are the organisers': those held in code,
 *  and the stored ones with no other writer (#573). What the organisers' team
 *  import accepts, so it neither puts a team into a teacher's competition nor
 *  changes one there: a teacher's own import is the only way into theirs
 *  (`teams.ts` beside the teacher module), which keeps their team limit. */
export function organisersCompetitionSource(source: Pick<CompetitionSource, 'listCompetitions'>):
  Pick<CompetitionSource, 'listCompetitions'> {
  return {
    async listCompetitions() {
      const others = new Set((await CompetitionModel.findAll({ attributes: ['id'], where: { createdBy: { [Op.ne]: null } } }))
        .map(({ id }) => id));
      return (await source.listCompetitions()).filter(({ id }) => !others.has(id));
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

/** `row`, unless its id is archived: the code's copy is then the one served,
 *  and a row stored before it was archived counts as none. Whatever reads a
 *  row for the copy served reads it through this. */
export function servedRow<Row extends { id: string }>(
  { archived }: Pick<ContentSources, 'archived'>, row: Row | null,
): Row | null {
  return row === null || archived.has(row.id) ? null : row;
}

/** Why an archived id is not changed or deleted. */
export function archivedError(kind: 'verseny' | 'feladat', id: string): string {
  return `${kind} ${id}: archivált, a kódban tárolt ${kind}, itt nem módosítható és nem törölhető`;
}

/** Where an id that is not archived is served from, given the code's copy and the database's row. */
export function storedInOf(inCode: object | undefined, row: { id: string, body: object } | null | undefined): StoredIn {
  if (row === null || row === undefined) return inCode === undefined ? 'database' : 'code';
  return inCode === undefined || canonical({ ...row.body, id: row.id }) === canonical(inCode)
    ? 'database' : 'database-overriding-code';
}

/** Where each of the served competitions `ids` is served from. */
export async function competitionsStoredIn(
  ids: readonly CompetitionId[], { competitions, archived }: Pick<ContentSources, 'competitions' | 'archived'>,
): Promise<Map<CompetitionId, StoredIn>> {
  const both = ids.filter(id => competitions.has(id) && !archived.has(id));
  const rows = new Map((both.length === 0 ? [] : await CompetitionModel.findAll({ where: { id: { [Op.in]: both } } }))
    .map(row => [row.id, row]));
  return new Map(ids.map(id => [id, archived.has(id) ? 'archive' : storedInOf(competitions.get(id), rows.get(id))]));
}

/** Where each of the served problems `ids` is served from. */
export async function problemsStoredIn(
  ids: readonly ProblemId[], { problems, archived }: Pick<ContentSources, 'problems' | 'archived'>,
): Promise<Map<ProblemId, StoredIn>> {
  const both = ids.filter(id => problems.has(id) && !archived.has(id));
  const rows = new Map((both.length === 0 ? [] : await ProblemModel.findAll({ where: { id: { [Op.in]: both } } }))
    .map(row => [row.id, row]));
  return new Map(ids.map(id => [id, archived.has(id) ? 'archive' : storedInOf(problems.get(id), rows.get(id))]));
}

/** Every competition, as stored and unvalidated: the database's, and the
 *  code's that are archived or that the database holds no copy of. What the
 *  problem editor and the picker count the uses of a problem in. */
export async function competitionsAsStored(
  { competitions, archived }: Pick<ContentSources, 'competitions' | 'archived'>, transaction?: Transaction,
): Promise<CompetitionConfig[]> {
  const rows = (await CompetitionModel.findAll({ order: [['id', 'ASC']], transaction })).filter(({ id }) => !archived.has(id));
  const stored = new Set(rows.map(({ id }) => id));
  return [
    ...[...competitions.values()].filter(({ id }) => !stored.has(id)),
    ...rows.map(({ id, body }) => ({ ...body, id })),
  ];
}

/** Logs each id that both the code and the database hold, whose database
 *  copy is the one served, unless it is archived: as information if it is the
 *  code's, as a warning if it differs, as the Versenyek tab marks it then. Refuses a problem stored
 *  under a competition's id in code, or the other way round, as ids are one
 *  namespace (`validateRegistry`). */
export async function reportIdsInCodeAndDatabase(registry: Pick<Registry, 'competitions' | 'problems' | 'archived'>): Promise<void> {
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
      console.info(`The database holds the ${kind} ${row.id} as the code does${registry.archived.has(row.id) ? '' : ', and serves its copy'}`);
    } else if (registry.archived.has(row.id)) {
      console.warn(`The database holds the ${kind} ${row.id} differently from the code, but it is archived: the code's copy is served`);
    } else {
      console.warn(`The database holds the ${kind} ${row.id} differently from the code, and serves its own copy`);
    }
  };
  problems.forEach(report('problem', registry.problems));
  competitions.forEach(report('competition', registry.competitions));
}

/** Where the backend reads competitions and problems from, and which of them
 *  are held in code: an id there is never newly written to the database, and
 *  an archived one never read from it. */
export type ContentSources = Pick<Registry, 'competitionSource' | 'problemSource' | 'competitions' | 'problems' | 'archived'>;

/** The sources the backend reads competitions and problems through: the
 *  database's and the registry's together, the database's copy of an id both
 *  hold served unless it is archived, the competitions validated as they are
 *  read. The archive comes first, so that it costs no query. Creates the
 *  tables if they are missing, and logs an id both hold, so a composition root
 *  calls this before serving anything. */
export async function openContentSources(teams: TeamsRepository, registry: Registry): Promise<ContentSources> {
  await teams.connect();
  await reportIdsInCodeAndDatabase(registry);
  const { competitions, problems, archived } = registry;
  const problemSource = combinedProblemSource(
    [inCodeProblemSource(only(problems, archived)), databaseProblemSource(), registry.problemSource]);
  const competitionSource = validatingCompetitionSource(
    combinedCompetitionSource(
      [inCodeCompetitionSource(only(competitions, archived)), databaseCompetitionSource(), registry.competitionSource]),
    problemSource,
    strategyGames,
  );
  return { competitionSource, problemSource, competitions, problems, archived };
}

/** The bundle of every competition and problem the database holds of the
 *  organisers', as they are stored, but for a copy identical to the code's: every server's code
 *  holds that too, and the import refuses an id the code holds. The relays'
 *  problems held in code it refers to. Nothing is validated, so that a stored
 *  competition the rules have since come to refuse can still be taken out and
 *  mended; the import validates it. */
export async function exportBundle({ competitions, problems }: Pick<ContentSources, 'competitions' | 'problems'>): Promise<Bundle> {
  const notAsInCode = (inCode: ReadonlyMap<string, object>) => (row: { id: string, body: object }) =>
    !inCode.has(row.id) || storedInOf(inCode.get(row.id), row) === 'database-overriding-code';
  // A bundle imported elsewhere is written as the organisers', so another
  // writer's rows would change hands (`importBundle`).
  const competitionRows = (await CompetitionModel.findAll({ where: { createdBy: null }, order: [['id', 'ASC']] }))
    .filter(notAsInCode(competitions));
  const problemRows = (await ProblemModel.findAll({ where: { createdBy: null }, order: [['id', 'ASC']] }))
    .filter(notAsInCode(problems));
  return {
    format: 'durer-competitions',
    version: 1,
    competitions: Object.fromEntries(competitionRows.map(({ id, body }) => [id, body])),
    problems: Object.fromEntries(problemRows.map(({ id, body }) => [id, body])),
  };
}
