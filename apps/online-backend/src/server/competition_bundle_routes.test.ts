import * as http from "node:http";
import type { AddressInfo } from "node:net";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Koa from "koa";
import Router from "@koa/router";
import type { Server } from "boardgame.io";
import type { Bundle } from "problem-bank";
import { registry } from "problem-bank/all";
import { hostedGames } from "../games";
import { ADMIN_USER, requireAdmin } from "./admin_session";
import type { BundleImportReport } from "./bundle_import";
import type { ContentSources } from "./database_sources";
import { openContentSources } from "./database_sources";
import { CompetitionModel, ProblemModel } from "./model";
import { configureTeamsRouter } from "./router";
import { import_teams_from_file } from "./team_import";
import { TEAM_COOKIE } from "./team_session";
import { startTestDatabase } from "./test_database";

// POST /team/admin/competitions/import and GET …/export, over HTTP against
// PGlite: a bundle is written whole or not at all (#813), and one exported
// imports again (#814), and one imported again reuses or overwrites what
// the database holds (#822).

const sample = JSON.parse(readFileSync(
  join(__dirname, "..", "..", "..", "..", "packages", "problem-bank", "fixtures", "sample-bundle.json"), "utf8",
)) as Bundle;
const FULL = "aqvco71pta--csomag-teljes";
const PASSWORD = "pw";

const hosted = hostedGames();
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
  configureTeamsRouter(router, database.teams, hosted.map(({ game }) => game), requireAdmin(PASSWORD), sources);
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
});

const admin = { authorization: `Basic ${btoa(`${ADMIN_USER}:${PASSWORD}`)}` };

async function post(
  body: unknown, headers: Record<string, string> = { ...admin, "content-type": "application/json" }, dryRun = false,
) {
  return await fetch(`http://127.0.0.1:${port}/team/admin/competitions/import${dryRun ? "?dryRun=1" : ""}`, {
    method: "POST", headers, body: JSON.stringify(body),
  });
}

async function importBundle(body: unknown, { dryRun } = { dryRun: false }): Promise<BundleImportReport> {
  const response = await post(body, undefined, dryRun);
  expect(response.status).toBe(200);
  return await response.json() as BundleImportReport;
}

async function storedIds() {
  return [
    ...(await CompetitionModel.findAll()).map(({ id }) => id),
    ...(await ProblemModel.findAll()).map(({ id }) => id),
  ].sort();
}

const sampleIds = [...Object.keys(sample.competitions), ...Object.keys(sample.problems)].sort();

it("lists a competition the database overrides the code's of as such, and the export round-trips (#861)", async () => {
  const IN_CODE = "klmgbpb334--minta-teljes";
  const inCode = registry.competitions.get(IN_CODE);
  if (inCode === undefined) throw new Error(`No ${IN_CODE} in the registry`);
  const { id, ...body } = inCode;
  expect((await importBundle(sample)).written).toBe(true);
  await CompetitionModel.create({ id, body: { ...body, metadata: { kind: "other", label: { hu: "Javított" } } }, createdBy: null });
  const listed = await (await fetch(`http://127.0.0.1:${port}/team/admin/competitions`, { headers: admin }))
    .json() as { id: string, storedIn: string }[];
  expect(listed.filter(({ id }) => id === IN_CODE).map(({ storedIn }) => storedIn)).toEqual(["database-overriding-code"]);

  // A copy identical to the code's is left out of the export, so the import takes it back.
  await CompetitionModel.update({ body }, { where: { id: IN_CODE } });
  const exported = await (await fetch(`http://127.0.0.1:${port}/team/admin/competitions/export`, { headers: admin }))
    .json() as Bundle;
  expect(exported).toEqual(sample);
  await database.reset();
  expect((await importBundle(exported)).written).toBe(true);
});

it("writes the sample bundle, which the list then shows as held in the database, and whose matches play", async () => {
  const report = await importBundle(sample);
  const entries = (bank: object) => Object.keys(bank).sort().map(id => ({ id, status: "new", startedTeams: 0 }));
  expect(report).toEqual({
    written: true, errors: [], warnings: [],
    competitions: entries(sample.competitions),
    problems: entries(sample.problems),
  });
  expect(await storedIds()).toEqual(sampleIds);

  const listed = await fetch(`http://127.0.0.1:${port}/team/admin/competitions`, { headers: admin });
  const competitions = await listed.json() as { id: string, storedIn: string }[];
  expect(competitions.find(({ id }) => id === FULL)?.storedIn).toBe("database");
  expect(competitions.find(({ id }) => id === "klmgbpb334--minta-teljes")?.storedIn).toBe("code");

  // A team each, since a team in the middle of one match may not start the other.
  const file = join(mkdtempSync(join(tmpdir(), "teams-")), "teams.tsv");
  writeFileSync(file, `Teamname\tCompetition\nAlpha\t${FULL}\nBravo\t${FULL}\n`);
  expect((await import_teams_from_file(database.teams, file, sources.competitionSource)).successful).toBe(2);
  for (const [name, match] of [["Alpha", "relay"], ["Bravo", "strategy"]]) {
    const team = (await database.teams.listTeams())?.find(({ teamName }) => teamName === name);
    if (team === undefined) throw new Error(`${name} was not imported`);
    await team.update({ pageState: "HOME" });
    const response = await fetch(`http://127.0.0.1:${port}/team/me/${match}/play`,
      { method: "POST", headers: { cookie: `${TEAM_COOKIE}=${team.teamId}` } });
    expect(response.status, match).toBe(200);
  }
});

it("writes nothing of a bundle with one invalid competition, and lists the validator's messages", async () => {
  const report = await importBundle({
    ...sample,
    competitions: { ...sample.competitions, [FULL]: { ...sample.competitions[FULL], strategy: { durationMinutes: 20, gameId: "nincs-ilyen" } } },
  });
  expect(report).toEqual({
    written: false, competitions: [], problems: [], warnings: [],
    errors: [`verseny ${FULL}: nincs ilyen stratégiás játék: nincs-ilyen`],
  });
  expect(await storedIds()).toEqual([]);
});

it("writes nothing of a bundle with an id the code holds, and names it", async () => {
  const inCode = "k5g58wuf6h--minta-korongok";
  const report = await importBundle({
    ...sample, problems: { ...sample.problems, [inCode]: { answer: 1, content: { hu: { problemText: "?" } } } },
  });
  expect(report.errors).toEqual([`feladat ${inCode}: ez az azonosító a kódban már egy feladaté`]);
  expect(await storedIds()).toEqual([]);
});

it("names a bundle problem whose id the database holds as a competition for what each is", async () => {
  const id = Object.keys(sample.problems)[0];
  await CompetitionModel.create({ id, body: sample.competitions[FULL], createdBy: null });
  const report = await importBundle(sample);
  expect(report.errors).toEqual([`feladat ${id}: ez az azonosító az adatbázisban már egy versenyé`]);
});

it("reports a stored problem the bundle builds on that breaks the rules, rather than failing", async () => {
  const stored = "ssssssssss--tarolt-hibas";
  await ProblemModel.create({ id: stored, body: { answer: 1.5, content: { hu: { problemText: "?" } } }, createdBy: null });
  const relay = { durationMinutes: 30, problems: [{ problemId: stored, points: 3 }] };
  const report = await importBundle({ ...sample, competitions: { [FULL]: { ...sample.competitions[FULL], relay } } });
  expect(report.errors).toEqual([
    `feladat ${stored}: a csomag ezt a már tárolt feladatot használja, de a tárolt feladat hibás`,
    `feladat ${stored}: a válasz (1.5) nem egész szám`,
  ]);
  expect(await storedIds()).toEqual([stored]);
});

describe("a bundle whose ids the database holds (#822)", () => {
  const PROBLEM = "10iqp4vy6b--csomag-kockak";
  const changed: Bundle = {
    ...sample,
    competitions: { ...sample.competitions, [FULL]: { ...sample.competitions[FULL], advancingPoints: 12 } },
    problems: { ...sample.problems, [PROBLEM]: { ...sample.problems[PROBLEM], answer: 28 } },
  };
  const bodies = async () => ({
    competitions: Object.fromEntries((await CompetitionModel.findAll()).map(({ id, body }) => [id, body])),
    problems: Object.fromEntries((await ProblemModel.findAll()).map(({ id, body }) => [id, body])),
  });

  async function startTeam() {
    const team = await database.teams.insertTeam({
      teamname: "Alpha", competitionId: FULL, email: "", other: "",
      teamId: "8eae8669-125c-42e5-8b49-89afbac31679", joinCode: "111-2222-333",
      credentials: "67676767-6767-4767-a767-676767676767",
    });
    await team.update({ pageState: "RELAY", relayMatchID: "some-match" });
  }

  it("reuses every id of a bundle imported twice, and writes nothing the second time", async () => {
    expect((await importBundle(sample)).written).toBe(true);
    const first = await bodies();
    const report = await importBundle(sample);
    expect(report).toMatchObject({ written: true, errors: [], warnings: [] });
    expect([...report.competitions, ...report.problems].map(({ status }) => status)).toEqual(sampleIds.map(() => "same"));
    expect(await bodies()).toEqual(first);
  });

  it("says in a dry run what a changed copy overwrites, with the stored copy, and writes it on Save", async () => {
    expect((await importBundle(sample)).written).toBe(true);
    const dryRun = await importBundle(changed, { dryRun: true });
    expect(dryRun).toMatchObject({ written: false, errors: [], warnings: [] });
    expect(dryRun.competitions.find(({ id }) => id === FULL))
      .toEqual({ id: FULL, status: "changed", before: { ...sample.competitions[FULL], id: FULL }, startedTeams: 0 });
    expect(dryRun.problems.find(({ id }) => id === PROBLEM))
      .toEqual({ id: PROBLEM, status: "changed", before: { ...sample.problems[PROBLEM], id: PROBLEM }, startedTeams: 0 });
    expect(dryRun.problems.filter(({ status }) => status === "same")).toHaveLength(Object.keys(sample.problems).length - 1);
    expect((await bodies()).problems[PROBLEM].answer).toBe(27);

    expect((await importBundle(changed)).written).toBe(true);
    const after = await bodies();
    expect(after.problems[PROBLEM].answer).toBe(28);
    expect(after.competitions[FULL].advancingPoints).toBe(12);
  });

  it("creates what is new beside what it reuses", async () => {
    const { [FULL]: full, ...rest } = sample.competitions;
    expect((await importBundle({ ...sample, competitions: rest })).written).toBe(true);
    const report = await importBundle(sample);
    expect(report.competitions.map(({ id, status }) => [id, status]))
      .toEqual(Object.keys(sample.competitions).sort().map(id => [id, id === FULL ? "new" : "same"]));
    expect((await bodies()).competitions[FULL]).toEqual(full);
  });

  it("warns, with the count, where an overwrite reaches a team that has started, and still writes", async () => {
    expect((await importBundle(sample)).written).toBe(true);
    await startTeam();
    const report = await importBundle(changed, { dryRun: true });
    expect(report.errors).toEqual([]);
    expect(report.competitions.find(({ id }) => id === FULL)?.startedTeams).toBe(1);
    expect(report.problems.find(({ id }) => id === PROBLEM)?.startedTeams).toBe(1);
    expect(report.warnings).toEqual([
      `verseny ${FULL}: 1 résztvevő már elindított meccset ebben a versenyben: a futó meccsek a régi beállításokkal `
        + "mennek tovább, a változás az ezután indulókra érvényes.",
      `feladat ${PROBLEM}: 1 résztvevő már elindított meccset egy versenyben, amely ezt a feladatot használja: `
        + "a futó meccsek a régi változattal mennek tovább, a javítás az ezután indulókra érvényes.",
      `feladat ${PROBLEM}: A válasz változik (27 → 28): a már indult résztvevők a régi válaszra, az ezután indulók `
        + "az újra kapnak pontot.",
    ]);
    expect((await importBundle(changed)).written).toBe(true);
  });

  it("refuses to overwrite a problem with one that leaves a competition outside the bundle without its language", async () => {
    expect((await importBundle(sample)).written).toBe(true);
    // The relay of 903xajr9et--csomag-valto is in Hungarian and English; this one in English alone.
    const USING = "903xajr9et--csomag-valto";
    const english = { ...sample.competitions[USING], languages: ["en" as const] };
    await CompetitionModel.update({ body: english }, { where: { id: USING } });
    const hungarianOnly = { ...sample.problems[PROBLEM], content: { hu: sample.problems[PROBLEM].content.hu } };
    const report = await importBundle({
      ...sample, competitions: { [FULL]: sample.competitions[FULL] }, problems: { [PROBLEM]: hungarianOnly },
    });
    expect(report.written).toBe(false);
    expect(report.errors).toEqual([`feladat ${PROBLEM}: nem maradna szövege a verseny nyelvén (angol): ${USING}`]);
  });
});

it.each([
  ["without the password", { "content-type": "application/json" }, 401],
  ["of anything but JSON", { ...admin, "content-type": "text/plain" }, 415],
])("refuses a bundle %s", async (_, headers, status) => {
  expect((await post(sample, headers)).status).toBe(status);
  expect(await storedIds()).toEqual([]);
});

async function exported(headers: Record<string, string> = admin) {
  return await fetch(`http://127.0.0.1:${port}/team/admin/competitions/export`, { headers });
}

describe("the export", () => {
  it("makes the bundle it was imported from, which imports again on an empty database", async () => {
    expect((await importBundle(sample)).written).toBe(true);
    const response = await exported();
    expect(response.status).toBe(200);
    const bundle = await response.json() as Bundle;
    // The in-code problem a relay reuses it refers to, as the sample does.
    expect(bundle).toEqual(sample);

    await database.reset();
    expect((await importBundle(bundle)).written).toBe(true);
    expect(await storedIds()).toEqual(sampleIds);
  });

  it("holds what the rules refuse, and a problem no relay uses, as they are stored", async () => {
    // Its relay uses a problem no one holds.
    const refused = { ...sample.competitions[FULL], relay: { durationMinutes: 30, problems: [{ problemId: "nnnnnnnnnn--nincs", points: 3 }] } };
    const unused = { answer: 1, content: { hu: { problemText: "Mennyi 1?" } } };
    await CompetitionModel.create({ id: FULL, body: refused, createdBy: null });
    await ProblemModel.create({ id: "nnnnnnnnnn--magaban", body: unused, createdBy: null });

    expect(await (await exported()).json()).toEqual({
      format: "durer-competitions", version: 1,
      competitions: { [FULL]: refused },
      problems: { "nnnnnnnnnn--magaban": unused },
    });
  });

  it("is an empty bundle for an empty database", async () => {
    expect(await (await exported()).json())
      .toEqual({ format: "durer-competitions", version: 1, competitions: {}, problems: {} });
  });

  it("refuses without the password", async () => {
    expect((await exported({})).status).toBe(401);
  });
});
