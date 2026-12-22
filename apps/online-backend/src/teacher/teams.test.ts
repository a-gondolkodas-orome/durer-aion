import * as http from "node:http";
import type { AddressInfo } from "node:net";
import Koa from "koa";
import Router from "@koa/router";
import type { Server } from "boardgame.io";
import { registry } from "problem-bank/all";
import type { CompetitionConfig, Problem } from "schemas";
import { ADMIN_USER, requireAdmin } from "../server/admin_session";
import type { CompetitionWriteReport } from "../server/competition_edit";
import { openContentSources, type ContentSources } from "../server/database_sources";
import { TeamModel } from "../server/model";
import { startTestDatabase } from "../server/test_database";
import { configureTeacherAccounts } from "./routes";
import { TEACHER_IMPORT_MAX_BYTES, TEACHER_TEAM_LIMIT } from "./teams";

// A teacher's teams over HTTP against PGlite (#573): imported into their own
// competitions alone, under identifiers the server makes, and listed to that
// teacher and no other.

const PASSWORD = "pw";
const admin = { authorization: `Basic ${btoa(`${ADMIN_USER}:${PASSWORD}`)}`, "content-type": "application/json" };
/** A competition held in code, the organisers', which no teacher imports into. */
const ORGANISERS_COMPETITION = "klmgbpb334--minta-teljes";

let database: Awaited<ReturnType<typeof startTestDatabase>>;
let sources: ContentSources;
let server: http.Server;
let port: number;
let handle: ReturnType<Koa["callback"]>;

beforeAll(async () => {
  vi.stubEnv("BOT_CREDENTIALS", "bot-credentials-for-this-test");
  database = await startTestDatabase();
  sources = await openContentSources(database.teams, registry);
  server = http.createServer((req, res) => { void handle(req, res); }).listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  port = (server.address() as AddressInfo).port;
}, 30_000);

afterAll(async () => {
  await new Promise(resolve => server?.close(resolve));
  await database?.stop();
  vi.unstubAllEnvs();
});

beforeEach(async () => {
  const app = new Koa<Koa.DefaultState, Server.AppCtx>();
  // Koa would log the refusals under test.
  app.silent = true;
  // The team views read the matches from boardgame.io's store.
  app.context.db = database.db;
  const router = new Router<Koa.DefaultState, Server.AppCtx>();
  await configureTeacherAccounts(router, database.teams, sources, requireAdmin(PASSWORD));
  app.use(router.routes());
  handle = app.callback();
  await database.reset();
});

const url = (path: string) => `http://127.0.0.1:${port}${path}`;

interface TeamView { teamId: string; teamName: string; competitionId: string; joinCode: string }
interface ImportResult { successful: number; existing: number; failed: number; export_table: string[][]; logs: { value: string[] } }

/** A teacher issued a link, logged in, and holding a competition of their own. */
async function teacher(name: string, competitionId: string) {
  const issued = await fetch(url("/team/admin/teachers"), { method: "POST", headers: admin, body: JSON.stringify({ name }) });
  const { token } = await issued.json() as { token: string };
  const login = await fetch(url("/teacher/login"),
    { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }) });
  const cookie = login.headers.get("set-cookie")?.split(";")[0] ?? "";
  const request = async (method: string, path: string, body?: RequestInit["body"]) =>
    await fetch(url(path), { method, headers: { cookie }, body });

  const problemId = `${competitionId.slice(0, 9)}p--feladat`;
  const problem: Problem = { id: problemId, answer: 7, content: { hu: { problemText: "Mennyi $3 + 4$?" } } };
  const competition: CompetitionConfig = {
    id: competitionId,
    languages: ["hu"],
    relay: { durationMinutes: 60, problems: [{ problemId, points: 3 }] },
    metadata: { kind: "other", label: { hu: name } },
  };
  const created = await fetch(url("/teacher/competitions"), {
    method: "POST", headers: { cookie, "content-type": "application/json" },
    body: JSON.stringify({ competition, problems: [problem] }),
  });
  expect(await created.json() as CompetitionWriteReport).toMatchObject({ written: true });

  return {
    request,
    teams: async () => {
      const response = await request("GET", "/teacher/teams");
      expect(response.status).toBe(200);
      return await response.json() as TeamView[];
    },
    import: async (...rows: string[][]) => {
      const body = new FormData();
      body.append("file", new Blob([[["Teamname", "Competition", "ID", "Login Code"], ...rows].map(row => row.join("\t")).join("\n")]),
        "teams.tsv");
      const response = await request("PUT", "/teacher/teams/import", body);
      expect(response.status).toBe(200);
      return await response.json() as ImportResult;
    },
  };
}

/** Backdates a team's import and last use, past sequelize, which sets both
 *  timestamps itself. */
async function lastUsedMonthsAgo(teamId: string, months: number) {
  const at = new Date();
  at.setMonth(at.getMonth() - months);
  await database.teams.sequelize.query(`UPDATE "Teams" SET "createdAt" = :at, "updatedAt" = :at WHERE "teamId" = :teamId`,
    { replacements: { at, teamId } });
}

const ANNA = "aaaaaaaaaa--anna-versenye";
const BELA = "bbbbbbbbbb--bela-versenye";

describe("a teacher's teams", () => {
  it("are imported into the teacher's competition under identifiers the server makes, and listed without credentials", async () => {
    const anna = await teacher("Anna", ANNA);
    const imported = await anna.import(["Alfa", ANNA, "", ""], ["Béta", ANNA, "", ""]);
    expect(imported).toMatchObject({ successful: 2, failed: 0 });
    // The export holds no credentials either, only the team's browser does.
    expect(imported.export_table.map(row => row[6])).toEqual(["", ""]);

    const listed = await anna.teams();
    expect(listed.map(({ teamName, competitionId }) => [teamName, competitionId])).toEqual([["Alfa", ANNA], ["Béta", ANNA]]);
    expect(listed[0].joinCode).toMatch(/^\d{3}-\d{4}-\d{3}$/);
    expect(listed[0]).not.toHaveProperty("credentials");
    expect(listed[0]).toHaveProperty("relayMatch");
  });

  it("go into no other teacher's competition, nor the organisers'", async () => {
    await teacher("Anna", ANNA);
    const bela = await teacher("Béla", BELA);

    const imported = await bela.import(["Alfa", ANNA, "", ""], ["Béta", ORGANISERS_COMPETITION, "", ""]);

    expect(imported).toMatchObject({ successful: 0, failed: 2 });
    expect(imported.logs.value).toEqual([
      expect.stringMatching(/^2\. sor \(Alfa\): Nincs ilyen verseny/),
      expect.stringMatching(/^3\. sor \(Béta\): Nincs ilyen verseny/),
    ]);
    expect(await TeamModel.count()).toBe(0);
  });

  it("are given identifiers of the server's, whatever the file holds, and show up in no other teacher's list", async () => {
    const anna = await teacher("Anna", ANNA);
    const bela = await teacher("Béla", BELA);
    await anna.import(["Alfa", ANNA, "", ""]);

    const picked = await bela.import(["Béta", BELA, "", "111-2222-333"]);

    expect(picked).toMatchObject({ successful: 1, failed: 0 });
    const [beta] = await bela.teams();
    expect(beta.joinCode).not.toBe("111-2222-333");
    expect((await bela.teams()).map(({ teamName }) => teamName)).toEqual(["Béta"]);
  });

  it("can be fed back as the import's export, which leaves them as they are", async () => {
    const anna = await teacher("Anna", ANNA);
    await anna.import(["Alfa", ANNA, "", ""]);
    const [alfa] = await anna.teams();

    expect(await anna.import(["Alfa", ANNA, alfa.teamId, alfa.joinCode])).toMatchObject({ successful: 0, existing: 1, failed: 0 });
  });

  it("are not imported from a file over the size limit", async () => {
    const anna = await teacher("Anna", ANNA);
    const body = new FormData();
    body.append("file", new Blob(["x".repeat(TEACHER_IMPORT_MAX_BYTES + 1)]), "teams.tsv");

    const response = await anna.request("PUT", "/teacher/teams/import", body);

    expect(response.status).toBe(413);
    expect(await response.json()).toMatchObject({ code: "IMPORT_TOO_LARGE" });
  });

  it("are not imported from a file under the limit sent with fields over it", async () => {
    const anna = await teacher("Anna", ANNA);
    const body = new FormData();
    body.append("file", new Blob(["Teamname\tCompetition\n"]), "teams.tsv");
    body.append("padding", "x".repeat(64 * 1024));

    const response = await anna.request("PUT", "/teacher/teams/import", body);

    expect(response.status).toBe(413);
    expect(await response.json()).toMatchObject({ code: "IMPORT_TOO_LARGE" });
  });

  // formidable refuses an empty file itself, with a status Koa does not read.
  it("are refused an empty file as one, not as a server error", async () => {
    const anna = await teacher("Anna", ANNA);
    const body = new FormData();
    body.append("file", new Blob([]), "teams.tsv");

    const response = await anna.request("PUT", "/teacher/teams/import", body);

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ code: "IMPORT_EMPTY_FILE" });
  });

  it("are deleted three months after their last use, every teacher's at any teacher's import, and their names are free again", async () => {
    const anna = await teacher("Anna", ANNA);
    const bela = await teacher("Béla", BELA);
    await anna.import(["Alfa", ANNA, "", ""], ["Béta", ANNA, "", ""]);
    await bela.import(["Gamma", BELA, "", ""]);
    const [alfa] = await anna.teams();
    const gamma = (await bela.teams())[0];
    await lastUsedMonthsAgo(alfa.teamId, 4);
    await lastUsedMonthsAgo(gamma.teamId, 4);

    // Anna's import deletes Béla's expired team too.
    const imported = await anna.import(["Alfa", ANNA, "", ""]);

    expect(imported).toMatchObject({ successful: 1, existing: 0 });
    expect(await TeamModel.findByPk(gamma.teamId)).toBeNull();
    const after = await anna.teams();
    expect(after.map(({ teamName }) => teamName).sort()).toEqual(["Alfa", "Béta"]);
    expect(after.find(({ teamName }) => teamName === "Alfa")?.teamId).not.toBe(alfa.teamId);
  });

  it("are listed without the expired ones, which the list leaves for the next import to delete", async () => {
    const anna = await teacher("Anna", ANNA);
    await anna.import(["Alfa", ANNA, "", ""], ["Béta", ANNA, "", ""]);
    const alfa = (await anna.teams()).find(({ teamName }) => teamName === "Alfa");
    await lastUsedMonthsAgo(alfa?.teamId ?? "", 4);

    expect((await anna.teams()).map(({ teamName }) => teamName)).toEqual(["Béta"]);
    expect(await TeamModel.findByPk(alfa?.teamId ?? "")).not.toBeNull();
  });

  it("do not keep their competition from being deleted once expired, though a live one does", async () => {
    const anna = await teacher("Anna", ANNA);
    await anna.import(["Alfa", ANNA, "", ""]);
    const [alfa] = await anna.teams();
    const deleteCompetition = async () => await (await anna.request("DELETE", `/teacher/competitions/${ANNA}`)).json();

    expect(await deleteCompetition()).toMatchObject({ deleted: false });

    await lastUsedMonthsAgo(alfa.teamId, 4);
    expect(await deleteCompetition()).toEqual({ deleted: true, errors: [] });
    expect(await TeamModel.findByPk(alfa.teamId)).toBeNull();
  });

  it("stay for three months after their last use, however long ago they were imported", async () => {
    const anna = await teacher("Anna", ANNA);
    await anna.import(["Alfa", ANNA, "", ""]);
    const [alfa] = await anna.teams();
    await lastUsedMonthsAgo(alfa.teamId, 4);
    expect(await anna.teams()).toEqual([]);

    await database.teams.goHome(await TeamModel.findByPk(alfa.teamId, { rejectOnEmpty: true }));
    await anna.import(["Béta", ANNA, "", ""]);

    expect((await anna.teams()).map(({ teamName }) => teamName)).toEqual(["Alfa", "Béta"]);
  });

  it("live three months anew once imported again, and are otherwise left as they are", async () => {
    const anna = await teacher("Anna", ANNA);
    await anna.import(["Alfa", ANNA, "", ""], ["Béta", ANNA, "", ""]);
    const [alfa, beta] = await anna.teams();
    const row = await TeamModel.findByPk(alfa.teamId, { rejectOnEmpty: true });
    await row.update({ startOpensAt: "2026-01-01T08:00:00Z", other: "jegyzet", pageState: "HOME" });
    await lastUsedMonthsAgo(alfa.teamId, 2);
    await lastUsedMonthsAgo(beta.teamId, 2);
    const before = (await TeamModel.findByPk(alfa.teamId, { rejectOnEmpty: true })).toJSON();
    const betaBefore = (await TeamModel.findByPk(beta.teamId, { rejectOnEmpty: true })).toJSON();
    const reimportedAt = Date.now();

    expect(await anna.import(["Alfa", ANNA, "", ""])).toMatchObject({ successful: 0, existing: 1, failed: 0 });

    const after = await TeamModel.findByPk(alfa.teamId, { rejectOnEmpty: true });
    expect(after.updatedAt.getTime()).toBeGreaterThanOrEqual(reimportedAt);
    expect(after.toJSON()).toEqual({ ...before, updatedAt: after.updatedAt });
    // One the file does not name is not renewed.
    expect((await TeamModel.findByPk(beta.teamId, { rejectOnEmpty: true })).toJSON()).toEqual(betaBefore);
  });

  it("are held to the teacher's limit", async () => {
    const anna = await teacher("Anna", ANNA);
    await anna.import(["Alfa", ANNA, "", ""]);
    // As if the teacher held all but one of their teams already.
    const many = Array.from({ length: TEACHER_TEAM_LIMIT - 2 }, (_, i) => ({
      teamId: crypto.randomUUID(), joinCode: `999-${String(i).padStart(4, "0")}-999`,
      teamName: `T${i}`, competitionId: ANNA, credentials: crypto.randomUUID(), email: "", other: "", pageState: "HOME" as const,
      relayMatchID: null, strategyMatchID: null, startOpensAt: null, startClosesAt: null,
    }));
    await TeamModel.bulkCreate(many, { validate: false });

    const imported = await anna.import(["Utolsó", ANNA, "", ""], ["Egy túl sok", ANNA, "", ""]);

    expect(imported).toMatchObject({ successful: 1, failed: 1 });
  });

});
