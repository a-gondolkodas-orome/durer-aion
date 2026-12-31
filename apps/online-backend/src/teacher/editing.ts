import type * as Router from "@koa/router";
import type { Server } from "boardgame.io";
import type { DefaultState } from "koa";
import koaBody from "koa-body";
import { isRecord } from "schemas";
import { apiErrorBody, refuse } from "../server/api_error";
import {
  createCompetition, deleteCompetition, startedTeams, writeCompetition, type CompetitionWriteReport,
} from "../server/competition_edit";
import { adminCompetitionView, competitionSummary, problemUses } from "../server/competition_view";
import type { ContentSources } from "../server/database_sources";
import { competitionsStoredIn, problemsStoredIn } from "../server/database_sources";
import type { TeamsRepository } from "../server/db";
import type { ImageUploads } from "../server/image_upload";
import { addImageRoutes } from "../server/image_upload_route";
import { CompetitionModel, ProblemModel } from "../server/model";
import { copyIdFor, ownProblemFor } from "../server/problem_copy";
import { adminProblemView, createProblem, deleteProblem, writeProblem } from "../server/problem_edit";
import { competitionsSeenBy, searchProblems, type ProblemOwner } from "../server/problem_search";
import { readDryRun } from "../server/router";
import { requireJson } from "../server/team_session";
import { PracticeLinkModel, teacherAuthor } from "./model";
import { purgeExpiredTeams } from "./purge";
import { teacherAuthorOf, type TeacherState } from "./session";

/** How many competitions and problems, copies included, one teacher may
 *  hold: far past what a teacher makes, so it stops a runaway script, not a
 *  teacher. */
export const TEACHER_COMPETITION_LIMIT = 200;
export const TEACHER_PROBLEM_LIMIT = 5000;

const competitionLimitError = `Legfeljebb ${TEACHER_COMPETITION_LIMIT} feladatsorod lehet.`;
const problemLimitError = `Legfeljebb ${TEACHER_PROBLEM_LIMIT} feladatod lehet, másolatokkal együtt.`;
export const OTHER_KIND_ONLY_ERROR = 'Tanár csak Egyéb fajtájú feladatsort készíthet: a Dürer fordulói a szervezőkéi.';
export const NO_STRATEGY_ERROR = 'Tanár feladatsorában csak váltó lehet, stratégiás játék nem.';
export const HUNGARIAN_ONLY_ERROR = 'Tanár feladatsora csak magyar nyelvű lehet.';
export const NO_ADVANCING_POINTS_ERROR = 'Tanár feladatsorának nincs továbbjutási pontszáma.';
export const NO_FINISH_MESSAGE_ERROR = 'Tanár feladatsorának nincs záróüzenete.';

/** Why a teacher may not write the competition a change brings: a teacher's
 *  is a Hungarian relay of the Egyéb kind, never a Dürer round nor one with a
 *  strategy game, an advancing score or a finish message of its own. A body
 *  of the wrong shape passes, for the core to refuse as it refuses the
 *  organisers'. */
export function teacherCompetitionErrors(body: unknown): string[] {
  const competition = isRecord(body) && isRecord(body.competition) ? body.competition : undefined;
  if (competition === undefined) return [];
  return [
    ...isRecord(competition.metadata) && competition.metadata.kind !== "other" ? [OTHER_KIND_ONLY_ERROR] : [],
    ...competition.strategy !== undefined ? [NO_STRATEGY_ERROR] : [],
    ...Array.isArray(competition.languages) && (competition.languages.length !== 1 || competition.languages[0] !== "hu")
      ? [HUNGARIAN_ONLY_ERROR] : [],
    ...competition.advancingPoints !== undefined ? [NO_ADVANCING_POINTS_ERROR] : [],
    ...competition.finishMessage !== undefined ? [NO_FINISH_MESSAGE_ERROR] : [],
  ];
}

/** The bytes one teacher may upload in any 24 hours, within the server's
 *  limit: a relay's figures several times over, and a twentieth of the
 *  server's, so one teacher's link in the wrong hands leaves the rest theirs. */
export const IMAGE_TEACHER_DAILY_BYTES = 10 * 1024 * 1024;

/** The folder of teachers' images: `teacher/`, beside `problems/` on a server
 *  and inside any other prefix, so that a key whose rights cover a scratch
 *  folder alone covers teachers' uploads too. Which teacher's an image is goes
 *  into `ImageUploads` alone, since the address is public. */
export function teacherImagePrefix(serverPrefix: string): string {
  return `${serverPrefix === 'problems/' ? '' : serverPrefix}teacher/`;
}

/** A teacher's competitions and problems, under `/teacher` (#573). The core
 *  functions keep each writer to its own rows (`mayChange`) and answer another
 *  writer's as no one's; these routes add the teacher as the writer, the
 *  limits, and the copy a teacher uses an organiser's problem as. */
export function configureTeacherEditing(
  router: Router<DefaultState, Server.AppCtx>,
  teams: TeamsRepository,
  sources: ContentSources,
  teacherSession: Router.Middleware<TeacherState, Server.AppCtx>,
  images?: ImageUploads,
) {
  // The session admits a route only with its teacher on the state, which the
  // routes do not declare: koa-body's middleware types allow no state of theirs.
  const ownCompetitionRows = async (createdBy: string) =>
    await CompetitionModel.findAll({ where: { createdBy }, order: [["id", "ASC"]] });
  const ownProblemCount = async (createdBy: string) => await ProblemModel.count({ where: { createdBy } });
  const refused = (errors: string[]): CompetitionWriteReport => ({ written: false, errors, warnings: [], startedTeams: 0 });

  /** The teacher's competitions, as the Versenyek tab lists the organisers',
   *  each with its practice link's token, null while practice is off. */
  router.get("/teacher/competitions", apiErrorBody, teacherSession, async (ctx) => {
    const windows = await teams.competitionWindows();
    const own = await ownCompetitionRows(teacherAuthorOf(ctx));
    const links = await PracticeLinkModel.findAll({ where: { competitionId: own.map(({ id }) => id) } });
    const tokens = new Map(links.map(({ competitionId, token }) => [competitionId, token]));
    ctx.body = own.map(({ id, body }) =>
      ({ ...competitionSummary({ ...body, id }, windows, "database"), practiceToken: tokens.get(id) ?? null }));
  });

  /** The competitions the picker filters by: the teacher's and the
   *  organisers', whose problems the teacher sees too, each marked as the
   *  admin list marks it. */
  router.get("/teacher/picker-competitions", apiErrorBody, teacherSession, async (ctx) => {
    const createdBy = teacherAuthorOf(ctx);
    const own = new Set((await ownCompetitionRows(createdBy)).map(({ id }) => id));
    const seen = await competitionsSeenBy(sources, createdBy);
    const windows = await teams.competitionWindows();
    const storedIn = await competitionsStoredIn(seen.map(({ id }) => id), sources);
    ctx.body = seen.map(competition => ({
      ...competitionSummary(competition, windows, storedIn.get(competition.id) ?? "database"),
      byOrganisers: !own.has(competition.id),
    }));
  });

  /** A new competition of the teacher's, as `POST /team/admin/competitions`
   *  takes one: its relay names the teacher's own problems and the new ones
   *  it brings. */
  router.post("/teacher/competitions", apiErrorBody, teacherSession, requireJson, koaBody(), async (ctx) => {
    const createdBy = teacherAuthorOf(ctx);
    const brought = isRecord(ctx.request.body) && Array.isArray(ctx.request.body.problems) ? ctx.request.body.problems.length : 0;
    const errors = [
      ...teacherCompetitionErrors(ctx.request.body),
      ...(await ownCompetitionRows(createdBy)).length >= TEACHER_COMPETITION_LIMIT ? [competitionLimitError] : [],
      ...await ownProblemCount(createdBy) + brought > TEACHER_PROBLEM_LIMIT ? [problemLimitError] : [],
    ];
    ctx.body = errors.length > 0 ? refused(errors)
      : await createCompetition(teams, ctx.request.body, sources, { dryRun: readDryRun(ctx), createdBy });
  });

  /** One of the teacher's competitions whole, answers included. */
  router.get("/teacher/competitions/:competitionId", apiErrorBody, teacherSession, async (ctx) => {
    const { competitionId } = ctx.params;
    const createdBy = teacherAuthorOf(ctx);
    const own = await ownCompetitionRows(createdBy);
    const competition = own.some(({ id }) => id === competitionId)
      ? await sources.competitionSource.getCompetition(competitionId) : undefined;
    if (competition === undefined) refuse(ctx, 404, "COMPETITION_NOT_FOUND", `No competition with id ${competitionId}.`);
    const problemIds = competition.relay?.problems.map(({ problemId }) => problemId) ?? [];
    const summary = competitionSummary(competition, await teams.competitionWindows(), "database");
    ctx.body = adminCompetitionView(summary, competition, await sources.problemSource.getProblems(problemIds),
      await problemsStoredIn(problemIds, sources),
      problemUses(own.map(({ id, body }) => ({ ...body, id }))), await startedTeams(competitionId));
  });

  router.put("/teacher/competitions/:competitionId", apiErrorBody, teacherSession, requireJson, koaBody(), async (ctx) => {
    const { competitionId } = ctx.params;
    const createdBy = teacherAuthorOf(ctx);
    const brought = isRecord(ctx.request.body) && Array.isArray(ctx.request.body.problems) ? ctx.request.body.problems.length : 0;
    const errors = [
      ...teacherCompetitionErrors(ctx.request.body),
      ...brought > 0 && await ownProblemCount(createdBy) + brought > TEACHER_PROBLEM_LIMIT ? [problemLimitError] : [],
    ];
    if (errors.length > 0) {
      ctx.body = refused(errors);
      return;
    }
    ctx.body = await writeCompetition(teams, competitionId, ctx.request.body, sources, { dryRun: readDryRun(ctx), createdBy })
      ?? refuse(ctx, 404, "COMPETITION_NOT_FOUND", `No competition with id ${competitionId}.`);
  });

  router.delete("/teacher/competitions/:competitionId", apiErrorBody, teacherSession, async (ctx) => {
    const { competitionId } = ctx.params;
    // An imported team refuses the delete, and the teacher's list shows no
    // expired one. A dry run purges too, to answer what the delete would.
    await purgeExpiredTeams(teams, new Date());
    const report = await deleteCompetition(teams, competitionId, sources, { dryRun: readDryRun(ctx), createdBy: teacherAuthorOf(ctx) })
      ?? refuse(ctx, 404, "COMPETITION_NOT_FOUND", `No competition with id ${competitionId}.`);
    if (report.deleted) await PracticeLinkModel.destroy({ where: { competitionId } });
    ctx.body = report;
  });

  /** The relay editor's picker for a teacher: their problems and the
   *  organisers', `owner` narrowing it to either (`searchProblems`). */
  router.get("/teacher/problems", apiErrorBody, teacherSession, async (ctx) => {
    const text = (value: unknown) => typeof value === "string" && value !== "" ? value : undefined;
    const competition = text(ctx.query.competition);
    const owner: ProblemOwner | undefined = ctx.query.owner === "own" || ctx.query.owner === "organisers" ? ctx.query.owner : undefined;
    ctx.body = await searchProblems({ q: text(ctx.query.q), competition, owner }, sources, teacherAuthorOf(ctx))
      ?? refuse(ctx, 404, "COMPETITION_NOT_FOUND", `No competition with id ${competition}.`);
  });

  /** A new problem of the teacher's, in no relay yet, as `{ problem }`. */
  router.post("/teacher/problems", apiErrorBody, teacherSession, requireJson, koaBody(), async (ctx) => {
    const createdBy = teacherAuthorOf(ctx);
    ctx.body = await ownProblemCount(createdBy) >= TEACHER_PROBLEM_LIMIT
      ? { ...refused([problemLimitError]), uses: [] }
      : await createProblem(teams, ctx.request.body, sources, { dryRun: readDryRun(ctx), createdBy });
  });

  /** The problem the teacher uses in place of `{ copyOf }`: their own as it
   *  is, an organiser's as their copy of it, made now if need be
   *  (`ownProblemFor`). */
  router.post("/teacher/problems/own", apiErrorBody, teacherSession, requireJson, koaBody(), async (ctx) => {
    const createdBy = teacherAuthorOf(ctx);
    const copyOf = isRecord(ctx.request.body) ? ctx.request.body.copyOf : undefined;
    if (typeof copyOf !== "string") refuse(ctx, 400, "TEACHER_INVALID_BODY", "Expected { copyOf: string }.");
    // At the limit, only a problem already the teacher's is answered: their
    // own, or a copy made before.
    if (await ownProblemCount(createdBy) >= TEACHER_PROBLEM_LIMIT
      && await ProblemModel.count({ where: { id: [copyOf, copyIdFor(createdBy, copyOf)], createdBy } }) === 0) {
      ctx.body = { created: false, errors: [problemLimitError] };
      return;
    }
    ctx.body = await ownProblemFor(teams, copyOf, sources, createdBy)
      ?? refuse(ctx, 404, "PROBLEM_NOT_FOUND", `No problem with id ${copyOf}.`);
  });

  router.get("/teacher/problems/:problemId", apiErrorBody, teacherSession, async (ctx) => {
    const { problemId } = ctx.params;
    ctx.body = await adminProblemView(problemId, sources, teacherAuthorOf(ctx))
      ?? refuse(ctx, 404, "PROBLEM_NOT_FOUND", `No problem with id ${problemId}.`);
  });

  router.put("/teacher/problems/:problemId", apiErrorBody, teacherSession, requireJson, koaBody(), async (ctx) => {
    const { problemId } = ctx.params;
    ctx.body = await writeProblem(teams, problemId, ctx.request.body, sources, { dryRun: readDryRun(ctx), createdBy: teacherAuthorOf(ctx) })
      ?? refuse(ctx, 404, "PROBLEM_NOT_FOUND", `No problem with id ${problemId}.`);
  });

  router.delete("/teacher/problems/:problemId", apiErrorBody, teacherSession, async (ctx) => {
    const { problemId } = ctx.params;
    ctx.body = await deleteProblem(teams, problemId, sources, { dryRun: readDryRun(ctx), createdBy: teacherAuthorOf(ctx) })
      ?? refuse(ctx, 404, "PROBLEM_NOT_FOUND", `No problem with id ${problemId}.`);
  });

  // The problem editor's images, as `/team/admin/images` takes the organisers'
  // (image_upload_route.ts), each recorded as its teacher's, so what one
  // uploaded can be told and counted apart. Not JSON, so no
  // `requireJson`: the session cookie's `SameSite=Lax` keeps a cross-site form
  // from sending it.
  addImageRoutes(router, "/teacher/images", teacherSession, teams, images, ({ prefix }, state) => ({
    prefix: teacherImagePrefix(prefix),
    createdBy: teacherAuthor((state as TeacherState).teacher.id),
    dailyBytes: IMAGE_TEACHER_DAILY_BYTES,
  }));
}
