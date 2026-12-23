import type * as Router from "@koa/router";
import type { Server } from "boardgame.io";
import { createHash, randomBytes } from "node:crypto";
import { Op } from "sequelize";
import { writeRefusal } from "../server/api_error";
import type { attemptLimiter } from "../server/rate_limit";
import { teacherAuthor, TeacherModel } from "./model";

/** A teacher's session (#573).
 *
 * The link an organiser hands out is `/tanar#<token>`: in the fragment, which
 * the browser sends to no server, so no access log or `Referer` holds it. The
 * page posts it to `/teacher/login` once, and the answer sets it as an
 * httpOnly cookie, with the flags `team_session.ts` explains for the team's.
 *
 * The cookie holds the token itself and the table its hash, looked up on every
 * request, so a rotated or revoked token ends every session it opened at once,
 * with no session table and no signing secret. The token is 128 random bits,
 * so an unsalted SHA-256 is enough: there is no dictionary to try.
 *
 * A week's lifetime from the last request: a teacher prepares a competition
 * over days, on their own computer more often than a shared one.
 */
export const TEACHER_COOKIE = "durer_teacher";
export const TEACHER_COOKIE_PATH = "/teacher";
export const TEACHER_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/** A new link token: 128 random bits, base64url. */
export function newToken(): string {
  return randomBytes(16).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** The teacher the token belongs to, unless the account is revoked. */
export async function teacherOfToken(token: string): Promise<TeacherModel | null> {
  const teacher = await TeacherModel.findOne({ where: { tokenHash: hashToken(token) } });
  return teacher === null || teacher.revokedAt !== null ? null : teacher;
}

/** Records that the teacher uses their pages today, for the organisers' list.
 *  One write per teacher per day: the condition is in the update too, for the
 *  several requests a page sends at once. */
export async function noteUse(teacher: TeacherModel): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);
  if (teacher.lastUsedOn === today) return;
  await TeacherModel.update({ lastUsedOn: today }, {
    where: { id: teacher.id, revokedAt: null, lastUsedOn: { [Op.or]: [null, { [Op.ne]: today }] } },
  });
}

export function setTeacherCookie(ctx: Server.AppCtx, token: string) {
  ctx.cookies.set(TEACHER_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: TEACHER_COOKIE_PATH,
    maxAge: TEACHER_COOKIE_MAX_AGE_MS,
    overwrite: true,
  });
}

export function clearTeacherCookie(ctx: Server.AppCtx) {
  ctx.cookies.set(TEACHER_COOKIE, null, { httpOnly: true, sameSite: "lax", path: TEACHER_COOKIE_PATH });
}

export interface TeacherState {
  teacher: TeacherModel;
}

/** The `createdBy` of what the signed-in teacher writes. */
export function teacherAuthorOf(ctx: { state: unknown }): string {
  return teacherAuthor((ctx.state as TeacherState).teacher.id);
}

/** Loads the cookie's teacher into `ctx.state.teacher`, renewing the cookie,
 *  or answers 401 and expires a cookie that names no teacher any more. Written
 *  rather than thrown, for the reason `requireTeam` gives.
 *
 *  A cookie is a guess at a token as much as a login is, so a cookie that
 *  names no teacher is charged to `attempts`, the login's own budget; a
 *  request with no cookie is not a guess and costs nothing. */
export function requireTeacher(attempts: ReturnType<typeof attemptLimiter>): Router.Middleware<TeacherState, Server.AppCtx> {
  return async (ctx, next) => {
    const token = ctx.cookies.get(TEACHER_COOKIE);
    if (!token) {
      if (token !== undefined) clearTeacherCookie(ctx);
      writeRefusal(ctx, 401, "NOT_LOGGED_IN", "Not logged in.");
      return;
    }
    if (!(await attempts.charge(ctx))) return;
    const teacher = await teacherOfToken(token);
    if (teacher === null) {
      clearTeacherCookie(ctx);
      writeRefusal(ctx, 401, "NOT_LOGGED_IN", "Not logged in.");
      return;
    }
    await attempts.refund(ctx);
    await noteUse(teacher);
    ctx.state.teacher = teacher;
    setTeacherCookie(ctx, token);
    await next();
  };
}
