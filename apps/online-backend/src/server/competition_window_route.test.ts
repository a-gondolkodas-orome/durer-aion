import * as http from "node:http";
import type { AddressInfo } from "node:net";
import Koa from "koa";
import Router from "@koa/router";
import type { Server } from "boardgame.io";
import { GameRelay } from "game";
import { registry } from "problem-bank/all";
import type { CompetitionConfig, Problem } from "schemas";
import { ADMIN_USER, requireAdmin } from "./admin_session";
import { configureTeamsRouter } from "./router";
import { TEAM_COOKIE } from "./team_session";
import { startTestDatabase } from "./test_database";
import { CompetitionModel, ProblemModel } from "./model";
import { type ContentSources, openContentSources } from "./database_sources";
import type { AdminCompetitionView } from "./competition_view";

// An in-code competition's window set on its edit page, against a real
// postgres: it is stored apart from the code, served to the admin page and
// the team, and holds the team's starts. Any other change puts a copy of the
// competition in the database, served in place of the code's (#997).

const TEAM_ID = "8eae8669-125c-42e5-8b49-89afbac31679";
const COMPETITION_ID = "klmgbpb334--minta-teljes";
const PASSWORD = "organiser-password";
const ADMIN = `Basic ${Buffer.from(`${ADMIN_USER}:${PASSWORD}`).toString("base64")}`;
const FUTURE = { opensAt: "2099-01-01T00:00+01:00", closesAt: "2099-01-01T21:00+01:00" };

let database: Awaited<ReturnType<typeof startTestDatabase>>;
let sources: ContentSources;
let server: http.Server;
let port: number;

beforeAll(async () => {
  vi.stubEnv("BOT_CREDENTIALS", "bot-credentials-for-this-test");
  database = await startTestDatabase();
  sources = await openContentSources(database.teams, registry);
  const app = new Koa<Koa.DefaultState, Server.AppCtx>();
  // Koa would log the refusals under test.
  app.silent = true;
  app.context.db = database.db;
  const router = new Router<Koa.DefaultState, Server.AppCtx>();
  configureTeamsRouter(router, database.teams, [GameRelay],
    requireAdmin(PASSWORD), sources);
  app.use(router.routes());
  const handle = app.callback();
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
  await database.reset();
  const team = await database.teams.insertTeam({
    teamname: "Alpha",
    competitionId: COMPETITION_ID,
    email: "team@example.com",
    other: "",
    teamId: TEAM_ID,
    joinCode: "111-2222-333",
    credentials: "67676767-6767-4767-a767-676767676767",
  });
  await team.update({ pageState: "HOME" });
});

const config = registry.competitions.get(COMPETITION_ID);
if (config === undefined) throw new Error(`No ${COMPETITION_ID} in the registry`);

/** Saves the in-code competition with `startWindow` in place of its own,
 *  as its edit page does. */
const setWindow = (startWindow: unknown, competitionId = COMPETITION_ID) =>
  fetch(`http://127.0.0.1:${port}/team/admin/competitions/${competitionId}`, {
    method: "PUT",
    headers: { authorization: ADMIN, "content-type": "application/json" },
    body: JSON.stringify({ competition: { ...config, id: competitionId, startWindow } }),
  });

const report = async (answer: Response) => {
  expect(answer.status).toBe(200);
  return await answer.json() as { written: boolean, errors: string[] };
};

const competitionWindow = async () => {
  const answer = await fetch(`http://127.0.0.1:${port}/team/admin/competitions`, { headers: { authorization: ADMIN } });
  const competitions = await answer.json() as { id: string, startWindow: unknown, configStartWindow: unknown }[];
  return competitions.find(({ id }) => id === COMPETITION_ID);
};

const asTeam = { cookie: `${TEAM_COOKIE}=${TEAM_ID}` };

it("holds the competition's teams to the window an organiser sets", async () => {
  expect((await report(await setWindow(FUTURE))).written).toBe(true);

  expect(await competitionWindow()).toMatchObject({ startWindow: FUTURE, configStartWindow: null });
  const view = await (await fetch(`http://127.0.0.1:${port}/team/me`, { headers: asTeam })).json() as
    { startWindow: unknown };
  expect(view.startWindow).toStrictEqual(FUTURE);
  const started = await fetch(`http://127.0.0.1:${port}/team/me/relay/play`, { method: "POST", headers: asTeam });
  expect(started.status).toBe(403);
});

it("returns the competition to its config's window when given that back", async () => {
  await setWindow(FUTURE);

  expect((await report(await setWindow(undefined))).written).toBe(true);

  expect(await competitionWindow()).toMatchObject({ startWindow: null, configStartWindow: null });
  const started = await fetch(`http://127.0.0.1:${port}/team/me/relay/play`, { method: "POST", headers: asTeam });
  expect(started.status).toBe(200);
});

it("refuses a window the rules refuse, and a competition the server does not have", async () => {
  const noOffset = await report(await setWindow({ opensAt: "2099-01-01T00:00" }));
  expect(noOffset).toMatchObject({ written: false, errors: [expect.stringContaining(COMPETITION_ID)] });
  expect((await setWindow(FUTURE, "nonexistent--competition")).status).toBe(404);
  expect(await competitionWindow()).toMatchObject({ startWindow: null });
});

const save = async (competition: CompetitionConfig, { problems = [], dryRun = false }: { problems?: Problem[], dryRun?: boolean } = {}) => {
  const answer = await fetch(`http://127.0.0.1:${port}/team/admin/competitions/${COMPETITION_ID}${dryRun ? "?dryRun=1" : ""}`, {
    method: "PUT", headers: { authorization: ADMIN, "content-type": "application/json" }, body: JSON.stringify({ competition, problems }),
  });
  expect(answer.status).toBe(200);
  return await answer.json() as { written: boolean, errors: string[], warnings: string[] };
};
const page = async () => await (await fetch(`http://127.0.0.1:${port}/team/admin/competitions/${COMPETITION_ID}`,
  { headers: { authorization: ADMIN } })).json() as AdminCompetitionView;
const CARRY_OVER = [expect.stringMatching(/^A kódban ettől eltérő változat van\..* vezesd át a kódba is/)];

it("saves any other change as the database's copy, its window with it, which is served until it is deleted", async () => {
  await setWindow(FUTURE);
  expect((await page()).inCode).toBeUndefined();
  const changed = { ...config, startWindow: FUTURE, advancingPoints: 99 };
  expect((await save({ ...changed, languages: [] })).errors).not.toEqual([]);
  expect(await save(changed, { dryRun: true })).toMatchObject({ written: false, errors: [], warnings: CARRY_OVER });
  expect(await CompetitionModel.findByPk(COMPETITION_ID)).toBeNull();

  expect(await save(changed)).toMatchObject({ written: true, errors: [], warnings: CARRY_OVER });
  expect(await sources.competitionSource.getCompetition(COMPETITION_ID)).toEqual(changed);
  expect((await CompetitionModel.findByPk(COMPETITION_ID))?.createdBy).toBeNull();
  expect((await database.teams.competitionWindows()).size).toBe(0);
  expect(await page()).toMatchObject({ storedIn: "database-overriding-code", startWindow: FUTURE, inCode: config });

  const deleted = await fetch(`http://127.0.0.1:${port}/team/admin/competitions/${COMPETITION_ID}`,
    { method: "DELETE", headers: { authorization: ADMIN } });
  expect(await deleted.json()).toEqual({ deleted: true, errors: [] });
  expect(await sources.competitionSource.getCompetition(COMPETITION_ID)).toEqual(config);
  expect(await page()).toMatchObject({ storedIn: "code", startWindow: null });
});

it("stores a change of the window alone apart, so that the code's fixes still reach the teams", async () => {
  expect((await save({ ...config, startWindow: FUTURE })).warnings).toEqual([]);
  expect(await CompetitionModel.findByPk(COMPETITION_ID)).toBeNull();
  expect((await page()).storedIn).toBe("code");
});

it("takes away a window the code gives with a copy, as what is stored apart cannot", async () => {
  const withWindow = { ...config, startWindow: FUTURE };
  vi.spyOn(sources.competitions, "get").mockImplementation(id => id === COMPETITION_ID ? withWindow : undefined);
  try {
    expect(await save(config)).toMatchObject({ written: true, warnings: CARRY_OVER });
  } finally {
    vi.restoreAllMocks();
  }
  expect((await CompetitionModel.findByPk(COMPETITION_ID))?.body.startWindow).toBeUndefined();
});

it("adds a new problem to the relay of one held in code", async () => {
  const problem: Problem = { id: "zzzzzzzzzz--uj", answer: 4, content: { hu: { problemText: "Mennyi 2+2?" } } };
  const relay = config.relay;
  if (relay === undefined) throw new Error("The competition has no relay");
  const changed = { ...config, relay: { ...relay, problems: [...relay.problems, { problemId: problem.id, points: 3 }] } };
  expect(await save(changed, { problems: [problem] })).toMatchObject({ written: true, errors: [] });
  expect(await ProblemModel.findByPk(problem.id)).not.toBeNull();
  expect((await page()).relayProblems.map(each => each.problem)).toContainEqual(problem);
});

it("is for organisers only", async () => {
  const answer = await fetch(`http://127.0.0.1:${port}/team/admin/competitions/${COMPETITION_ID}`, {
    method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ competition: config }),
  });
  expect(answer.status).toBe(401);
});
