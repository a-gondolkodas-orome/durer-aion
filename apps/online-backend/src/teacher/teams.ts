import type * as Router from "@koa/router";
import type { Server } from "boardgame.io";
import type { DefaultState } from "koa";
import koaBody from "koa-body";
import type { CompetitionConfig, CompetitionSource } from "schemas";
import { apiErrorBody, refuse } from "../server/api_error";
import type { ContentSources } from "../server/database_sources";
import type { TeamsRepository } from "../server/db";
import { adminTeamView, adminTeamViews } from "../server/match_status";
import { CompetitionModel, TeamModel } from "../server/model";
import { import_teams_from_tsv, withUploadedTsv } from "../server/team_import";
import { resetMatch } from "../server/team_manage";
import { teacherAuthor } from "./model";
import type { TeacherState } from "./session";

/** The teams one teacher may hold across their competitions: a few schools'
 *  worth many times over, against a runaway file rather than real use. */
export const TEACHER_TEAM_LIMIT = 2000;

/** A team as a teacher sees it: the admin view without the match credentials,
 *  which only the team's own browser needs. The join code stays, since the
 *  teacher is who hands it out. */
function teacherTeamView<T extends object>(view: T): Omit<T, "credentials"> {
  return Object.fromEntries(Object.entries(view).filter(([key]) => key !== "credentials")) as Omit<T, "credentials">;
}

/** A teacher's teams under `/teacher/teams` (#573): imported into their own
 *  competitions only, listed, and their relay reset. Teachers' competitions
 *  are relays alone (`teacherCompetitionErrors`), so there is no strategy
 *  match to reset. */
export function configureTeacherTeams(
  router: Router<DefaultState, Server.AppCtx>,
  teams: TeamsRepository,
  sources: ContentSources,
  teacherSession: Router.Middleware<TeacherState, Server.AppCtx>,
) {
  const author = (ctx: { state: unknown }) => teacherAuthor((ctx.state as TeacherState).teacher.id);
  const ownCompetitionIds = async (createdBy: string) =>
    (await CompetitionModel.findAll({ attributes: ["id"], where: { createdBy } })).map(({ id }) => id);
  const ownTeams = async (createdBy: string) => await TeamModel.findAll({
    where: { competitionId: await ownCompetitionIds(createdBy) },
    order: [["competitionId", "ASC"], ["teamName", "ASC"]],
  });
  /** The teacher's team `teamId`, or a 404 as for a team no one has. */
  const ownTeam = async (ctx: Server.AppCtx & { state: unknown }) => {
    const { teamId } = ctx.params as { teamId: string };
    return await TeamModel.findOne({ where: { teamId, competitionId: await ownCompetitionIds(author(ctx)) } })
      ?? refuse(ctx, 404, "TEAM_NOT_FOUND", `Team not found with teamID ${teamId}.`);
  };

  router.get("/teacher/teams", apiErrorBody, teacherSession, async (ctx) => {
    ctx.body = (await adminTeamViews(ctx.db, await ownTeams(author(ctx)))).map(teacherTeamView);
  });

  /** The organisers' TSV import, into the teacher's competitions alone: a row
   *  naming any other is refused as one naming no competition. */
  router.put("/teacher/teams/import", apiErrorBody, teacherSession, koaBody({ multipart: true }), async (ctx) => {
    const createdBy = author(ctx);
    const own = new Set(await ownCompetitionIds(createdBy));
    const competitionSource: CompetitionSource = {
      getCompetition: async (id: string): Promise<CompetitionConfig | undefined> =>
        own.has(id) ? await sources.competitionSource.getCompetition(id) : undefined,
      listCompetitions: async () =>
        (await sources.competitionSource.listCompetitions()).filter(({ id }) => own.has(id)),
    };
    const held = await TeamModel.count({ where: { competitionId: [...own] } });
    ctx.body = await withUploadedTsv(ctx, async (filepath) => await import_teams_from_tsv(teams, filepath, competitionSource, {
      generatedIdentifiers: true,
      newTeams: Math.max(0, TEACHER_TEAM_LIMIT - held),
    }));
  });

  router.post("/teacher/teams/:teamId/reset/relay", apiErrorBody, teacherSession, async (ctx) => {
    const team = await ownTeam(ctx);
    await resetMatch(team, "RELAY");
    ctx.body = teacherTeamView(await adminTeamView(ctx.db, team));
  });
}
