import type * as Router from "@koa/router";
import type { Server } from "boardgame.io";
import type { DefaultState } from "koa";
import koaBody from "koa-body";
import { randomUUID } from "node:crypto";
import type { requireAdmin } from "../server/admin_session";
import type { ContentSources } from "../server/database_sources";
import type { TeamsRepository } from "../server/db";
import type { ImageUploads } from "../server/image_upload";
import { apiErrorBody, refuse } from "../server/api_error";
import { attemptLimiter } from "../server/rate_limit";
import { requireJson } from "../server/team_session";
import { configureTeacherEditing } from "./editing";
import { configureTeacherPractice } from "./practice";
import { configureTeacherTeams } from "./teams";
import { isTeacherId, openTeacherTables, TeacherModel } from "./model";
import {
  clearTeacherCookie, hashToken, newToken, noteUse, requireTeacher, setTeacherCookie, teacherOfToken, type TeacherState,
} from "./session";

/** Wrong teacher tokens allowed one client per quarter hour, at login and in
 *  the session cookie together. A token is 128 random bits, so the limit is
 *  not what keeps it unguessed; it keeps a script from loading the database,
 *  as the admin limit does (`rate_limit.ts`). */
export const TEACHER_LOGIN_ATTEMPT_LIMIT = 10;
export const TEACHER_LOGIN_ATTEMPT_WINDOW_SECONDS = 15 * 60;

const MAX_FIELD_LENGTH = 255;

/** Whether `TEACHER_ACCOUNTS` turns the teacher accounts on: `on`, or off when
 *  unset or `off`. Only a server built from the public repo turns them on
 *  (README.md beside this file). */
export function teacherAccountsEnabled(value: string | undefined): boolean {
  if (value === undefined || value === "" || value === "off") return false;
  if (value === "on") return true;
  throw new Error(`TEACHER_ACCOUNTS is ${JSON.stringify(value)}; it must be "on" or "off", or unset.`);
}

/** A teacher as the organisers' Tanárok tab lists one: never the token's hash. */
export interface TeacherView {
  id: string;
  name: string;
  revoked: boolean;
  /** The day the teacher last opened their own pages, `YYYY-MM-DD`; null for never. */
  lastUsedOn: string | null;
  createdAt: string;
}

function teacherView({ id, name, revokedAt, lastUsedOn, createdAt }: TeacherModel): TeacherView {
  return { id, name, revoked: revokedAt !== null, lastUsedOn, createdAt: createdAt.toISOString() };
}

/** Creates the module's tables and adds the teacher accounts' routes: the
 *  organisers' under `/team/admin/teachers`, behind their login, and the
 *  teachers' own under `/teacher`, which nginx and the dev server send to the
 *  backend: their login here, and their competitions, problems and images
 *  (`editing.ts`), their teams (`teams.ts`) and their practice links
 *  (`practice.ts`). */
export async function configureTeacherAccounts(
  router: Router<DefaultState, Server.AppCtx>,
  teams: TeamsRepository,
  sources: ContentSources,
  adminAuth: ReturnType<typeof requireAdmin>,
  images?: ImageUploads,
): Promise<void> {
  await openTeacherTables(teams.sequelize);
  // Per router, as the join limit is (`configureTeamsRouter`). One budget for
  // the login and the cookie, so a guess costs the same sent either way.
  const tokenAttempts = attemptLimiter({ limit: TEACHER_LOGIN_ATTEMPT_LIMIT, windowSeconds: TEACHER_LOGIN_ATTEMPT_WINDOW_SECONDS });
  const loginLimit: Router.Middleware<DefaultState, Server.AppCtx> = async (ctx, next) => {
    if (!(await tokenAttempts.charge(ctx))) return;
    await next();
    if (ctx.status < 400) await tokenAttempts.refund(ctx);
  };
  const teacherSession = requireTeacher(tokenAttempts);

  async function teacherOf(ctx: Server.AppCtx): Promise<TeacherModel> {
    const { teacherId } = ctx.params as { teacherId: string };
    return (isTeacherId(teacherId) ? await TeacherModel.findByPk(teacherId) : null)
      ?? refuse(ctx, 404, "TEACHER_NOT_FOUND", `No teacher with id ${teacherId}.`);
  }

  // Every teacher, revoked ones included, oldest first.
  router.get("/team/admin/teachers", adminAuth, apiErrorBody, async (ctx) => {
    ctx.body = (await TeacherModel.findAll({ order: [["createdAt", "ASC"]] })).map(teacherView);
  });

  /** A new teacher from `{ name }`, answered with the link's token,
   *  which is shown this once. */
  router.post("/team/admin/teachers", adminAuth, apiErrorBody, requireJson, koaBody(), async (ctx) => {
    const { name } = (ctx.request.body ?? {}) as Record<string, unknown>;
    if (typeof name !== "string" || name.trim() === "" || name.length > MAX_FIELD_LENGTH) {
      refuse(ctx, 400, "TEACHER_INVALID_BODY", `Expected { name: string }, at most ${MAX_FIELD_LENGTH} characters.`);
    }
    const token = newToken();
    const teacher = await TeacherModel.create({ id: randomUUID(), name: name.trim(), tokenHash: hashToken(token), revokedAt: null });
    ctx.body = { teacher: teacherView(teacher), token };
  });

  // Rotating and revoking ask for JSON as issuing does: a cross-site form
  // cannot send it, and the browser would attach the organisers' cached Basic
  // credentials to one.

  /** A new token for the teacher, which ends the old one and every session
   *  opened with it: for a link that was lost or went astray. */
  router.post("/team/admin/teachers/:teacherId/rotate", adminAuth, apiErrorBody, requireJson, async (ctx) => {
    const teacher = await teacherOf(ctx);
    if (teacher.revokedAt !== null) {
      refuse(ctx, 409, "TEACHER_REVOKED", `Teacher ${teacher.id} is revoked.`);
    }
    const token = newToken();
    teacher.tokenHash = hashToken(token);
    await teacher.save();
    ctx.body = { teacher: teacherView(teacher), token };
  });

  /** Ends the account and every session of it, for good; what the teacher
   *  wrote stays until it is purged. */
  router.post("/team/admin/teachers/:teacherId/revoke", adminAuth, apiErrorBody, requireJson, async (ctx) => {
    const teacher = await teacherOf(ctx);
    if (teacher.revokedAt === null) {
      teacher.revokedAt = new Date();
      await teacher.save();
    }
    ctx.body = { teacher: teacherView(teacher) };
  });

  /** Logs a teacher in: the link's token, as `{ token }`, answered with the
   *  session cookie. Limited as `/team/join` is, and for its reasons. */
  router.post("/teacher/login", loginLimit, apiErrorBody, requireJson, koaBody(), async (ctx) => {
    const { token } = (ctx.request.body ?? {}) as Record<string, unknown>;
    if (typeof token !== "string") refuse(ctx, 400, "TEACHER_INVALID_BODY", "Expected { token: string }.");
    const teacher = await teacherOfToken(token)
      ?? refuse(ctx, 404, "UNKNOWN_TEACHER_LINK", "No teacher has this link.");
    await noteUse(teacher);
    setTeacherCookie(ctx, token);
    ctx.body = { id: teacher.id, name: teacher.name };
  });

  router.post("/teacher/logout", apiErrorBody, requireJson, (ctx) => {
    clearTeacherCookie(ctx);
    ctx.status = 204;
  });

  router.get<TeacherState>("/teacher/me", apiErrorBody, teacherSession, (ctx) => {
    const { id, name } = ctx.state.teacher;
    ctx.body = { id, name };
  });

  configureTeacherEditing(router, teams, sources, teacherSession, images);
  configureTeacherTeams(router, teams, sources, teacherSession);
  configureTeacherPractice(router, sources, teacherSession);
}
