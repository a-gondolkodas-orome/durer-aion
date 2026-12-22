import type * as Router from "@koa/router";
import type { Server } from "boardgame.io";
import type { DefaultState } from "koa";
import koaBody from "koa-body";
import { apiErrorBody } from "../server/api_error";
import type { ContentSources } from "../server/database_sources";
import type { TeamsRepository } from "../server/db";
import { adminTeamViews, fetchMatchStates, isInProgress } from "../server/match_status";
import { CompetitionModel, TeamModel } from "../server/model";
import { import_teams_from_file, refuseTeamsUpload, withUploadedTeams } from "../server/team_import";
import { matchesOf, purgeExpiredTeams, teacherTeamCutoff } from "./purge";
import { teacherAuthorOf, type TeacherState } from "./session";

/** The teams one teacher may hold across their competitions: a few schools'
 *  worth many times over, against a runaway file rather than real use. */
export const TEACHER_TEAM_LIMIT = 2000;

/** The largest team list a teacher may upload: a full TEACHER_TEAM_LIMIT of teams,
 *  each row a few hundred bytes, fits with room to spare. Under nginx's
 *  default 1 MB request body, like the image limit, so the server's refusal is
 *  the one a teacher sees, and the server holds to it without nginx too. */
export const TEACHER_IMPORT_MAX_BYTES = 900 * 1024;

/** A teacher's teams under `/teacher/teams` (#573): imported into their own
 *  competitions only, and listed. The import first deletes every teacher's
 *  expired teams (`purgeExpiredTeams`); the list leaves out the teacher's own
 *  that are expired but not yet deleted, and like the purge keeps one whose
 *  match is in progress. */
export function configureTeacherTeams(
  router: Router<DefaultState, Server.AppCtx>,
  teams: TeamsRepository,
  sources: ContentSources,
  teacherSession: Router.Middleware<TeacherState, Server.AppCtx>,
) {
  const ownCompetitionIds = async (createdBy: string) =>
    (await CompetitionModel.findAll({ attributes: ["id"], where: { createdBy } })).map(({ id }) => id);
  const ownTeams = async (createdBy: string) => await TeamModel.findAll({
    where: { competitionId: await ownCompetitionIds(createdBy) },
    order: [["competitionId", "ASC"], ["teamName", "ASC"]],
  });

  router.get("/teacher/teams", apiErrorBody, teacherSession, async (ctx) => {
    const teamRows = await ownTeams(teacherAuthorOf(ctx));
    const now = new Date();
    const cutoff = teacherTeamCutoff(now);
    const expiredStates = await fetchMatchStates(ctx.db, matchesOf(teamRows.filter(({ createdAt }) => createdAt < cutoff)));
    const listed = teamRows.filter(team => team.createdAt >= cutoff || matchesOf([team]).some(id => {
      const state = expiredStates.get(id);
      return state !== undefined && isInProgress(state, now);
    }));
    // The admin view without the match credentials, which only the team's own
    // browser needs (JSON leaves an undefined key out). The join code stays,
    // since the teacher is who hands it out.
    ctx.body = (await adminTeamViews(ctx.db, listed))
      .map(view => ({ ...view, credentials: undefined }));
  });

  /** The organisers' team import, of the name and the competition alone, into
   *  the teacher's competitions alone: a row naming any other is refused as
   *  one naming no competition. */
  router.put("/teacher/teams/import", apiErrorBody, teacherSession, koaBody({
    multipart: true,
    // The import sends no field but the file, so a few kB of fields is plenty.
    formidable: { maxFileSize: TEACHER_IMPORT_MAX_BYTES, maxFieldsSize: 16 * 1024 },
    onError: refuseTeamsUpload,
  }), async (ctx) => {
    // Before the count: an expired team frees its slot, and its name.
    await purgeExpiredTeams(teams, new Date());
    const own = new Set(await ownCompetitionIds(teacherAuthorOf(ctx)));
    const competitionSource = {
      listCompetitions: async () =>
        (await sources.competitionSource.listCompetitions()).filter(({ id }) => own.has(id)),
    };
    const held = await TeamModel.count({ where: { competitionId: [...own] } });
    ctx.body = await withUploadedTeams(ctx, filepath => import_teams_from_file(teams, filepath, competitionSource, {
      nameAndCompetitionOnly: true,
      newTeams: Math.max(0, TEACHER_TEAM_LIMIT - held),
    }));
  });
}
