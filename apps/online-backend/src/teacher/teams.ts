import type * as Router from "@koa/router";
import type { Server } from "boardgame.io";
import type { DefaultState } from "koa";
import koaBody from "koa-body";
import type { CompetitionConfig, CompetitionSource } from "schemas";
import { apiErrorBody } from "../server/api_error";
import type { ContentSources } from "../server/database_sources";
import type { TeamsRepository } from "../server/db";
import { adminTeamViews } from "../server/match_status";
import { CompetitionModel, TeamModel } from "../server/model";
import { import_teams_from_tsv, refuseUpload, withUploadedTsv } from "../server/team_import";
import { teacherAuthor } from "./model";
import type { TeacherState } from "./session";

/** The teams one teacher may hold across their competitions: a few schools'
 *  worth many times over, against a runaway file rather than real use. */
export const TEACHER_TEAM_LIMIT = 2000;

/** The largest TSV a teacher may upload: a full TEACHER_TEAM_LIMIT of teams,
 *  each row a few hundred bytes, fits with room to spare. Under nginx's
 *  default 1 MB request body, like the image limit, so the server's refusal is
 *  the one a teacher sees, and the server holds to it without nginx too. */
export const TEACHER_IMPORT_MAX_BYTES = 900 * 1024;

/** What the admin view holds that a teacher's does not: the match credentials,
 *  which only the team's own browser needs, and `other`, which carries the
 *  organisers' notes and the admin routes' audit trail. The join code stays,
 *  since the teacher is who hands it out. */
const ORGANISERS_ONLY = ["credentials", "other"] as const;
type OrganisersOnly = typeof ORGANISERS_ONLY[number];

/** A team as a teacher sees it. */
function teacherTeamView<T extends object>(view: T): Omit<T, OrganisersOnly> {
  return Object.fromEntries(Object.entries(view)
    .filter(([key]) => !(ORGANISERS_ONLY as readonly string[]).includes(key))) as Omit<T, OrganisersOnly>;
}

/** A teacher's teams under `/teacher/teams` (#573): imported into their own
 *  competitions only, and listed. */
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

  router.get("/teacher/teams", apiErrorBody, teacherSession, async (ctx) => {
    ctx.body = (await adminTeamViews(ctx.db, await ownTeams(author(ctx)))).map(teacherTeamView);
  });

  /** The organisers' TSV import, into the teacher's competitions alone: a row
   *  naming any other is refused as one naming no competition. */
  router.put("/teacher/teams/import", apiErrorBody, teacherSession, koaBody({
    multipart: true,
    // The import sends no field but the file, so a few kB of fields is plenty.
    formidable: { maxFileSize: TEACHER_IMPORT_MAX_BYTES, maxFieldsSize: 16 * 1024 },
    onError: refuseUpload,
  }), async (ctx) => {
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
      withheldCredentials: true,
    }));
  });
}
