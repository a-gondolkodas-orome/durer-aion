import * as http from "node:http";
import type { AddressInfo } from "node:net";
import Koa from "koa";
import Router from "@koa/router";
import type { Server } from "boardgame.io";
import { ADMIN_USER, requireAdmin } from "../server/admin_session";
import { registry } from "problem-bank/all";
import type { ContentSources } from "../server/database_sources";
import { openContentSources } from "../server/database_sources";
import { startTestDatabase } from "../server/test_database";
import { TeacherModel } from "./model";
import { configureTeacherAccounts, TEACHER_LOGIN_ATTEMPT_LIMIT, teacherAccountsEnabled, type TeacherView } from "./routes";
import { hashToken, TEACHER_COOKIE, TEACHER_COOKIE_PATH } from "./session";

// The teacher accounts over HTTP against PGlite (#573): organisers issue,
// rotate and revoke a teacher's link, and the link logs the teacher in.

const PASSWORD = "pw";
const admin = { authorization: `Basic ${btoa(`${ADMIN_USER}:${PASSWORD}`)}`, "content-type": "application/json" };
const json = { "content-type": "application/json" };

let database: Awaited<ReturnType<typeof startTestDatabase>>;
let sources: ContentSources;
let server: http.Server;
let port: number;
let router: Router<Koa.DefaultState, Server.AppCtx>;
let adminAuth: ReturnType<typeof requireAdmin>;

// A server per test, so each starts with an empty attempt budget.
let handle: ReturnType<Koa["callback"]>;

beforeAll(async () => {
  database = await startTestDatabase();
  sources = await openContentSources(database.teams, registry);
  server = http.createServer((req, res) => { void handle(req, res); }).listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  port = (server.address() as AddressInfo).port;
}, 30_000);

afterAll(async () => {
  await new Promise(resolve => server?.close(resolve));
  await database?.stop();
});

beforeEach(async () => {
  const app = new Koa<Koa.DefaultState, Server.AppCtx>();
  // Koa would log the refusals under test.
  app.silent = true;
  router = new Router<Koa.DefaultState, Server.AppCtx>();
  adminAuth = requireAdmin(PASSWORD);
  await configureTeacherAccounts(router, database.teams, sources, adminAuth);
  app.use(router.routes());
  handle = app.callback();
  await database.reset();
});

const url = (path: string) => `http://127.0.0.1:${port}${path}`;

async function issue(name = "Kovács Anna"): Promise<{ teacher: TeacherView, token: string }> {
  const response = await fetch(url("/team/admin/teachers"), { method: "POST", headers: admin, body: JSON.stringify({ name }) });
  expect(response.status).toBe(200);
  return await response.json() as { teacher: TeacherView, token: string };
}

/** Logs in with `token`, answering the response and the cookie it set, if any. */
async function login(token: unknown) {
  const response = await fetch(url("/teacher/login"), { method: "POST", headers: json, body: JSON.stringify({ token }) });
  const setCookie = response.headers.get("set-cookie");
  const cookie = setCookie?.split(";")[0];
  return { response, cookie, setCookie };
}

const today = () => new Date().toISOString().slice(0, 10);

const me = async (cookie: string | undefined) =>
  await fetch(url("/teacher/me"), { headers: cookie === undefined ? {} : { cookie } });

describe("the switch", () => {
  it("is off unless TEACHER_ACCOUNTS is on, and refuses any other value", () => {
    expect(teacherAccountsEnabled(undefined)).toBe(false);
    expect(teacherAccountsEnabled("")).toBe(false);
    expect(teacherAccountsEnabled("off")).toBe(false);
    expect(teacherAccountsEnabled("on")).toBe(true);
    expect(() => teacherAccountsEnabled("true")).toThrow(/TEACHER_ACCOUNTS/);
  });
});

describe("issuing a link", () => {
  it("answers the token once and stores only its hash", async () => {
    const { teacher, token } = await issue();
    expect(teacher).toEqual({ id: expect.any(String), name: "Kovács Anna", revoked: false, lastUsedOn: null, createdAt: expect.any(String) });
    expect(token).toMatch(/^[A-Za-z0-9_-]{22}$/);
    const row = await TeacherModel.findByPk(teacher.id);
    expect(row?.tokenHash).toBe(hashToken(token));
    expect(JSON.stringify(row?.toJSON())).not.toContain(token);

    const listed = await fetch(url("/team/admin/teachers"), { headers: admin });
    expect(await listed.json()).toEqual([teacher]);
  });

  it("refuses a body without a name", async () => {
    for (const body of [{}, { name: " " }, { name: 3 }, { name: "x".repeat(256) }]) {
      const response = await fetch(url("/team/admin/teachers"), { method: "POST", headers: admin, body: JSON.stringify(body) });
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({ code: "TEACHER_INVALID_BODY" });
    }
    expect(await TeacherModel.count()).toBe(0);
  });

  it("is for the organisers alone, behind their login first", async () => {
    expect((await fetch(url("/team/admin/teachers"))).status).toBe(401);
    const created = await fetch(url("/team/admin/teachers"), { method: "POST", headers: json, body: JSON.stringify({ name: "A" }) });
    expect(created.status).toBe(401);
    expect(await TeacherModel.count()).toBe(0);
    const organisers = router.stack.filter(layer => /^\/team\/admin\//i.test(layer.path));
    expect(organisers.map(layer => layer.path)).not.toEqual([]);
    expect(organisers.filter(layer => (layer.stack as unknown[])[0] !== adminAuth)).toEqual([]);
  });
});

describe("logging in", () => {
  it("exchanges the token for an httpOnly cookie scoped to the teacher routes", async () => {
    const { teacher, token } = await issue();
    const { response, cookie, setCookie } = await login(token);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: teacher.id, name: teacher.name });
    expect(cookie).toBe(`${TEACHER_COOKIE}=${token}`);
    expect(setCookie).toMatch(new RegExp(`path=${TEACHER_COOKIE_PATH}`, "i"));
    expect(setCookie?.toLowerCase()).toContain("httpOnly".toLowerCase());
    expect(setCookie).toMatch(/samesite=lax/i);

    const answered = await me(cookie);
    expect(answered.status).toBe(200);
    expect(await answered.json()).toEqual({ id: teacher.id, name: teacher.name });
  });

  it("refuses an unknown token and a body without one", async () => {
    await issue();
    const unknown = await login("nincs-ilyen");
    expect(unknown.response.status).toBe(404);
    expect(await unknown.response.json()).toMatchObject({ code: "UNKNOWN_TEACHER_LINK" });
    expect(unknown.cookie).toBeUndefined();
    const missing = await login(undefined);
    expect(missing.response.status).toBe(400);
    expect(await missing.response.json()).toMatchObject({ code: "TEACHER_INVALID_BODY" });
  });

  it("asks for a session on the teacher's own routes, and ends it on logout", async () => {
    expect((await me(undefined)).status).toBe(401);
    const { token } = await issue();
    const { cookie = "" } = await login(token);
    const out = await fetch(url("/teacher/logout"), { method: "POST", headers: { ...json, cookie } });
    expect(out.status).toBe(204);
    expect(out.headers.get("set-cookie")).toMatch(new RegExp(`^${TEACHER_COOKIE}=;`));
  });

  it("stops guessing at the limit, the right token included", async () => {
    const { token } = await issue();
    for (let attempt = 0; attempt < TEACHER_LOGIN_ATTEMPT_LIMIT; attempt++) {
      expect((await login(`rossz-${attempt}`)).response.status).toBe(404);
    }
    const { response } = await login(token);
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).not.toBeNull();
  });

  it("charges a cookie that names no teacher to the same budget, and a good one nothing", async () => {
    const { token } = await issue();
    const { cookie } = await login(token);
    for (let attempt = 0; attempt <= TEACHER_LOGIN_ATTEMPT_LIMIT; attempt++) {
      expect((await me(cookie)).status).toBe(200);
    }
    for (let attempt = 0; attempt < TEACHER_LOGIN_ATTEMPT_LIMIT; attempt++) {
      expect((await me(`${TEACHER_COOKIE}=rossz-${attempt}`)).status).toBe(401);
    }
    expect((await me(`${TEACHER_COOKIE}=rossz`)).status).toBe(429);
    expect((await login(token)).response.status).toBe(429);
  });
});

describe("the last day a teacher used their pages", () => {
  const lastUsedOn = async (id: string) => (await TeacherModel.findByPk(id))?.lastUsedOn;

  it("is set by the login, and by a request of a session opened on an earlier day", async () => {
    const { teacher, token } = await issue();
    expect(await lastUsedOn(teacher.id)).toBeNull();
    const { cookie } = await login(token);
    expect(await lastUsedOn(teacher.id)).toBe(today());

    await TeacherModel.update({ lastUsedOn: "2026-01-02" }, { where: { id: teacher.id } });
    expect((await me(cookie)).status).toBe(200);
    const listed = await fetch(url("/team/admin/teachers"), { headers: admin });
    expect(await listed.json()).toMatchObject([{ id: teacher.id, lastUsedOn: today() }]);
  });

  it("is written once a day", async () => {
    const { token } = await issue();
    const update = vi.spyOn(TeacherModel, "update");
    try {
      const { cookie } = await login(token);
      expect(update).toHaveBeenCalledTimes(1);
      await me(cookie);
      await login(token);
      expect(update).toHaveBeenCalledTimes(1);
    } finally {
      update.mockRestore();
    }
  });

  it("is not moved by a revoked teacher", async () => {
    const { teacher, token } = await issue();
    const { cookie } = await login(token);
    await TeacherModel.update({ lastUsedOn: "2026-01-02", revokedAt: new Date() }, { where: { id: teacher.id } });
    expect((await me(cookie)).status).toBe(401);
    expect((await login(token)).response.status).toBe(404);
    expect(await lastUsedOn(teacher.id)).toBe("2026-01-02");
  });
});

describe("rotating and revoking", () => {
  it("rotating ends the old link and its sessions, and the new link logs in", async () => {
    const { teacher, token } = await issue();
    const { cookie } = await login(token);
    const rotated = await fetch(url(`/team/admin/teachers/${teacher.id}/rotate`), { method: "POST", headers: admin });
    expect(rotated.status).toBe(200);
    const { token: fresh } = await rotated.json() as { token: string };
    expect(fresh).not.toBe(token);

    const ended = await me(cookie);
    expect(ended.status).toBe(401);
    // The stale cookie is expired, so the browser stops sending it.
    expect(ended.headers.get("set-cookie")).toMatch(new RegExp(`^${TEACHER_COOKIE}=;`));
    expect((await login(token)).response.status).toBe(404);
    expect((await me((await login(fresh)).cookie)).status).toBe(200);
  });

  it("revoking ends the link and its sessions for good, and keeps the row", async () => {
    const { teacher, token } = await issue();
    const { cookie } = await login(token);
    const revoked = await fetch(url(`/team/admin/teachers/${teacher.id}/revoke`), { method: "POST", headers: admin });
    expect(await revoked.json()).toEqual({ teacher: { ...teacher, revoked: true, lastUsedOn: today() } });

    expect((await me(cookie)).status).toBe(401);
    expect((await login(token)).response.status).toBe(404);
    const rotated = await fetch(url(`/team/admin/teachers/${teacher.id}/rotate`), { method: "POST", headers: admin });
    expect(rotated.status).toBe(409);
    expect(await rotated.json()).toMatchObject({ code: "TEACHER_REVOKED" });
    expect(await TeacherModel.count()).toBe(1);
  });

  it("answers 404 for a teacher no one issued, and for an id that is no UUID", async () => {
    for (const id of ["00000000-0000-4000-8000-000000000000", "nincs-ilyen"]) {
      const response = await fetch(url(`/team/admin/teachers/${id}/revoke`), { method: "POST", headers: admin });
      expect(response.status).toBe(404);
      expect(await response.json()).toMatchObject({ code: "TEACHER_NOT_FOUND" });
    }
  });

  it("refuses a rotate or revoke that is not JSON, as a cross-site form would be", async () => {
    const { teacher, token } = await issue();
    const form = { authorization: admin.authorization, "content-type": "application/x-www-form-urlencoded" };
    for (const action of ["rotate", "revoke"]) {
      const response = await fetch(url(`/team/admin/teachers/${teacher.id}/${action}`), { method: "POST", headers: form });
      expect(response.status).toBe(415);
      expect(await response.json()).toMatchObject({ code: "JSON_REQUIRED" });
    }
    expect((await login(token)).response.status).toBe(200);
  });
});
