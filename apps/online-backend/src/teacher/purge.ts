import type { State } from "boardgame.io";
import { col, Op, where, type Transaction, type WhereOptions } from "sequelize";
import type { TeamsRepository } from "../server/db";
import { isInProgress } from "../server/match_status";
import { CompetitionModel, CompetitionWindowModel, ImageUploadModel, ProblemModel, TeamModel } from "../server/model";
import { isTeacherId, openTeacherTable, TeacherModel, teacherAuthor } from "./model";

/** What `purgeTeachers` removed, or with `dryRun` would remove. */
export interface PurgeReport {
  /** False when it removed nothing: a dry run, or `errors`. */
  purged: boolean;
  /** Why it removed nothing; empty when it could. */
  errors: string[];
  teachers: { id: string; name: string }[];
  competitions: string[];
  problems: string[];
  /** The teams imported into those competitions, and the matches they started. */
  teams: number;
  matches: number;
  /** The teachers' image folders in the bucket, which no server key may
   *  delete (docs/DEPLOYMENT.md § *Image uploads*): an organiser does, by hand. */
  imageFolders: string[];
}

/** One teacher, by id, or every teacher and the `Teachers` table with them. */
export type PurgeTarget = { teacherId: string } | "all";

const TEACHER_AUTHOR_PREFIX = teacherAuthor("");

/**
 * Removes what teachers wrote (#573): their competitions with the windows set
 * for them, the teams imported into those and the teams' matches, and their
 * problems; then the teacher's row, or, for `all`, the whole `Teachers`
 * table, which is the last step of deleting the module (README.md beside
 * this file). The one operation that crosses ownership (`mayChange`).
 *
 * All of it or nothing, in one transaction. It refuses while a teacher it
 * would remove is not revoked, so no one is editing what it deletes, and while
 * a competition it keeps names a problem it would delete, which the core's
 * rule that a relay names only its writer's problems should make impossible.
 */
export async function purgeTeachers(
  teams: TeamsRepository,
  target: PurgeTarget,
  { dryRun }: { dryRun: boolean },
): Promise<PurgeReport> {
  const queryInterface = teams.sequelize.getQueryInterface();
  // Only an `all` purge meets a database with no table: one whose server never
  // had teacher accounts, which still may hold nothing of theirs.
  const hasTable = target !== "all" || await queryInterface.tableExists("Teachers");
  if (hasTable) await openTeacherTable(teams.sequelize);

  return await teams.sequelize.transaction(async (transaction) => {
    const teacherRows = !hasTable || (target !== "all" && !isTeacherId(target.teacherId)) ? [] : await TeacherModel.findAll({
      where: target === "all" ? {} : { id: target.teacherId },
      order: [["createdAt", "ASC"]],
      transaction,
    });
    const errors: string[] = [];
    if (target !== "all" && teacherRows.length === 0) errors.push(`No teacher has the id ${target.teacherId}.`);
    for (const { id, name, revokedAt } of teacherRows) {
      if (revokedAt === null) errors.push(`Teacher ${id} (${name}) is not revoked: revoke their link on the Tanárok tab first.`);
    }

    const createdBy: WhereOptions<{ createdBy: string | null }> = target === "all"
      ? { createdBy: { [Op.startsWith]: TEACHER_AUTHOR_PREFIX } }
      : { createdBy: teacherAuthor(target.teacherId) };
    const competitions = (await CompetitionModel.findAll({ attributes: ["id"], where: createdBy, order: [["id", "ASC"]], transaction }))
      .map(({ id }) => id);
    const problems = (await ProblemModel.findAll({ attributes: ["id"], where: createdBy, order: [["id", "ASC"]], transaction }))
      .map(({ id }) => id);
    errors.push(...await keptCompetitionsNaming(new Set(problems), competitions, transaction));

    const teamRows = await TeamModel.findAll({
      attributes: ["teamId", "relayMatchID", "strategyMatchID"],
      where: { competitionId: competitions },
      transaction,
    });
    const matchIDs = matchesOf(teamRows);

    const teacherIds = target === "all" ? undefined : new Set([target.teacherId]);
    const report: PurgeReport = {
      purged: false,
      errors,
      teachers: teacherRows.map(({ id, name }) => ({ id, name })),
      competitions,
      problems,
      teams: teamRows.length,
      matches: matchIDs.length,
      imageFolders: await imageFolders(teacherIds, transaction),
    };
    if (errors.length > 0 || dryRun) return report;

    await destroyTeams(teams, teamRows, transaction);
    await CompetitionWindowModel.destroy({ where: { competitionId: competitions }, transaction });
    await CompetitionModel.destroy({ where: { id: competitions }, transaction });
    await ProblemModel.destroy({ where: { id: problems }, transaction });
    if (target === "all") {
      if (hasTable) await queryInterface.dropTable("Teachers", { transaction });
    } else {
      await TeacherModel.destroy({ where: { id: target.teacherId }, transaction });
    }
    return { ...report, purged: true };
  });
}

/** How long a teacher's team lives after its import, in months (#961). */
export const TEACHER_TEAM_LIFETIME_MONTHS = 3;

/** The import time before which a teacher's team has expired at `now`. */
export function teacherTeamCutoff(now: Date): Date {
  const cutoff = new Date(now);
  cutoff.setMonth(cutoff.getMonth() - TEACHER_TEAM_LIFETIME_MONTHS);
  return cutoff;
}

/**
 * Deletes every teacher's teams imported over TEACHER_TEAM_LIFETIME_MONTHS
 * before `now`, with their matches (#961), and returns how many. A team with a
 * match in progress is kept, for a later purge to take: another teacher's
 * import must not end a round being played.
 *
 * What it bounds is the number of join codes a guesser faces
 * (`rate_limit.ts`). It runs on no timer, but before each teacher's import
 * (`teams.ts`): import is the only way a code appears, so purging every
 * teacher's — not only the importing one's — keeps the live codes to those
 * imported in the lifetime before the latest import. An expired team stays
 * until the next import, which adds no code to that bound; the teacher's list
 * leaves it out meanwhile. A teacher's competition delete runs it too
 * (`editing.ts`), since a team the list leaves out must not refuse one.
 */
export async function purgeExpiredTeams(teams: TeamsRepository, now: Date): Promise<number> {
  const cutoff = teacherTeamCutoff(now);
  return await teams.sequelize.transaction(async (transaction) => {
    const competitions = (await CompetitionModel.findAll({
      attributes: ["id"],
      where: { createdBy: { [Op.startsWith]: TEACHER_AUTHOR_PREFIX } },
      transaction,
    })).map(({ id }) => id);
    const expired = await TeamModel.findAll({
      attributes: ["teamId", "relayMatchID", "strategyMatchID"],
      // A timestamp, so named as a column (`OmitTimestamps`).
      where: { [Op.and]: [{ competitionId: competitions }, where(col("createdAt"), Op.lt, cutoff)] },
      transaction,
    });
    const playing = await matchesInProgress(teams, matchesOf(expired), now, transaction);
    const teamRows = expired.filter(team => !matchesOf([team]).some(id => playing.has(id)));
    await destroyTeams(teams, teamRows, transaction);
    return teamRows.length;
  });
}

type TeamMatches = Pick<TeamModel, "teamId" | "relayMatchID" | "strategyMatchID">;

/** The ids of the matches the teams have started. */
export function matchesOf(teamRows: TeamMatches[]): string[] {
  return teamRows.flatMap(({ relayMatchID, strategyMatchID }) =>
    [relayMatchID, strategyMatchID].filter((id): id is string => id !== null));
}

/** Those of `matchIDs` still being played at `now`. */
async function matchesInProgress(teams: TeamsRepository, matchIDs: string[], now: Date, transaction: Transaction): Promise<Set<string>> {
  if (matchIDs.length === 0) return new Set();
  // The model bgio-postgres registers over its "Games" table (match_status.ts).
  const rows = await teams.sequelize.model("Match").findAll({
    attributes: ["id", "state"], where: { id: matchIDs }, raw: true, transaction,
  }) as unknown as { id: string; state: Pick<State, "G" | "ctx"> | null }[];
  return new Set(rows.filter(({ state }) => state !== null && isInProgress(state, now)).map(({ id }) => id));
}

async function destroyTeams(teams: TeamsRepository, teamRows: TeamMatches[], transaction: Transaction) {
  if (teamRows.length === 0) return;
  // The model bgio-postgres registers over its "Games" table (match_status.ts).
  await teams.sequelize.model("Match").destroy({ where: { id: matchesOf(teamRows) }, transaction });
  await TeamModel.destroy({ where: { teamId: teamRows.map(({ teamId }) => teamId) }, transaction });
}

/** An error for each competition outside `purged` whose relay names a problem
 *  in `problems`, which a purge would leave naming nothing. */
async function keptCompetitionsNaming(problems: Set<string>, purged: string[], transaction: Transaction): Promise<string[]> {
  if (problems.size === 0) return [];
  const kept = await CompetitionModel.findAll({
    attributes: ["id", "body"],
    where: { id: { [Op.notIn]: purged } },
    order: [["id", "ASC"]],
    transaction,
  });
  return kept.flatMap(({ id, body }) => {
    const named = (body.relay?.problems ?? []).map(({ problemId }) => problemId).filter(each => problems.has(each));
    return named.length === 0 ? [] : [`Competition ${id}, which stays, names ${named.join(", ")}, which would be deleted.`];
  });
}

/** The image folders, `…teacher/<id>/`, the teachers have uploaded to:
 *  `teacherIds`', or every teacher's. Read from the uploads' log, since no
 *  server key may list the bucket. */
async function imageFolders(teacherIds: Set<string> | undefined, transaction: Transaction): Promise<string[]> {
  const rows = await ImageUploadModel.findAll({
    attributes: ["key"],
    where: { key: { [Op.like]: "%teacher/%" } },
    transaction,
  });
  const folders = new Set(rows.flatMap(({ key }) => {
    const match = /^(.*?teacher\/([^/]+)\/)/.exec(key);
    return match !== null && (teacherIds === undefined || teacherIds.has(match[2])) ? [match[1]] : [];
  }));
  return [...folders].sort();
}
