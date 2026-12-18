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
// competitions alone, under identifiers the server makes, listed and reset by
// that teacher and no other.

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

interface TeamView { teamId: string; teamName: string; competitionId: string; joinCode: string; relayMatchID: string | null; other: string }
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

  it("are not given identifiers the teacher picked, nor do they show up in another teacher's list", async () => {
    const anna = await teacher("Anna", ANNA);
    const bela = await teacher("Béla", BELA);
    await anna.import(["Alfa", ANNA, "", ""]);

    const picked = await bela.import(["Béta", BELA, "", "111-2222-333"]);

    expect(picked).toMatchObject({ successful: 0, failed: 1 });
    expect(await bela.teams()).toEqual([]);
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

  it("have their relay reset by their teacher alone", async () => {
    const anna = await teacher("Anna", ANNA);
    const bela = await teacher("Béla", BELA);
    await anna.import(["Alfa", ANNA, "", ""]);
    const [alfa] = await anna.teams();
    const running = { G: { start: new Date().toISOString(), end: "2099-01-01T00:00:00Z", points: 0 }, ctx: {} };
    await database.db.createMatch("alfa-relay", {
      initialState: running as never, metadata: { gameName: "relay", players: {} } as never,
    });
    await TeamModel.update({ relayMatchID: "alfa-relay", pageState: "RELAY" }, { where: { teamId: alfa.teamId } });

    expect((await bela.request("POST", `/teacher/teams/${alfa.teamId}/reset/relay`)).status).toBe(404);
    expect((await anna.request("POST", "/teacher/teams/not-a-team/reset/relay")).status).toBe(404);
    expect((await TeamModel.findByPk(alfa.teamId))?.relayMatchID).toBe("alfa-relay");

    const reset = await anna.request("POST", `/teacher/teams/${alfa.teamId}/reset/relay`);
    expect(reset.status).toBe(200);
    const view = await reset.json() as TeamView;
    expect(view).toMatchObject({ relayMatchID: null, other: "prevrelayid:alfa-relay" });
    expect(view).not.toHaveProperty("credentials");
    expect((await TeamModel.findByPk(alfa.teamId))?.pageState).toBe("HOME");
  });
});
