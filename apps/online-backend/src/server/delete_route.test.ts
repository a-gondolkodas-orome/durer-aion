import * as http from "node:http";
import type { AddressInfo } from "node:net";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import Koa from "koa";
import Router from "@koa/router";
import type { Server } from "boardgame.io";
import type { Bundle } from "problem-bank";
import { registry } from "problem-bank/all";
import { hostedGames } from "../games";
import { ADMIN_USER, requireAdmin } from "./admin_session";
import type { DeleteReport } from "./competition_edit";
import type { ContentSources } from "./database_sources";
import { importBundle } from "./bundle_import";
import { openContentSources } from "./database_sources";
import { CompetitionModel, ProblemModel } from "./model";
import { configureTeamsRouter } from "./router";
import { startTestDatabase } from "./test_database";

// DELETE /team/admin/competitions/:id and /team/admin/problems/:id over HTTP
// against PGlite (#823): a database competition goes while no team is
// imported into it, a database problem while no relay uses it, and nothing
// held in code goes at all.

const sample = JSON.parse(readFileSync(
  join(__dirname, "..", "..", "..", "..", "packages", "problem-bank", "fixtures", "sample-bundle.json"), "utf8",
)) as Bundle;
const FULL = "aqvco71pta--csomag-teljes";
const RELAY_ONLY = "903xajr9et--csomag-valto";
// Used by FULL's relay alone.
const PAROS = "roow9oo75t--csomag-paros";
// Used by both relays.
const KOCKAK = "10iqp4vy6b--csomag-kockak";
const PASSWORD = "pw";
const { relay } = sample.competitions[FULL];
if (relay === undefined) throw new Error(`The sample's ${FULL} has a relay`);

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
  configureTeamsRouter(router, database.teams, hostedGames().map(({ game }) => game), requireAdmin(PASSWORD), sources);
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
  expect((await importBundle(database.teams, sample, sources)).written).toBe(true);
});

const admin = { authorization: `Basic ${btoa(`${ADMIN_USER}:${PASSWORD}`)}` };

async function del(kind: "competitions" | "problems", id: string, { dryRun = false } = {}) {
  return await fetch(`http://127.0.0.1:${port}/team/admin/${kind}/${id}${dryRun ? "?dryRun=1" : ""}`, {
    method: "DELETE", headers: admin,
  });
}

async function report(kind: "competitions" | "problems", id: string, options?: { dryRun?: boolean }): Promise<DeleteReport> {
  const response = await del(kind, id, options);
  expect(response.status).toBe(200);
  return await response.json() as DeleteReport;
}

async function importTeam(competitionId: string) {
  await database.teams.insertTeam({
    teamname: "Alpha", competitionId, email: "", other: "",
    teamId: "8eae8669-125c-42e5-8b49-89afbac31679", joinCode: "111-2222-333",
    credentials: "67676767-6767-4767-a767-676767676767",
  });
}

describe("deleting a competition", () => {
  it("deletes one no team is imported into, with its window, and keeps its relay's problems", async () => {
    await database.teams.setCompetitionWindow(FULL, { opensAt: "2099-02-01T14:00+01:00" });
    expect(await report("competitions", FULL)).toEqual({ deleted: true, errors: [] });
    expect(await CompetitionModel.findByPk(FULL)).toBeNull();
    expect((await database.teams.competitionWindows()).has(FULL)).toBe(false);
    expect(await ProblemModel.findByPk(PAROS)).not.toBeNull();
    expect((await fetch(`http://127.0.0.1:${port}/team/admin/competitions/${FULL}`, { headers: admin })).status).toBe(404);
  });

  it("deletes nothing on a dry run, and answers what the delete would do", async () => {
    expect(await report("competitions", FULL, { dryRun: true })).toEqual({ deleted: false, errors: [] });
    expect(await CompetitionModel.findByPk(FULL)).not.toBeNull();
  });

  // Read as "not 1", `dryRun=true` was the real delete.
  it("refuses a dryRun other than 1, and deletes nothing", async () => {
    for (const dryRun of ["true", "0", ""]) {
      const response = await fetch(`http://127.0.0.1:${port}/team/admin/competitions/${FULL}?dryRun=${dryRun}`, {
        method: "DELETE", headers: admin,
      });
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({ code: "INVALID_DRY_RUN" });
    }
    expect(await CompetitionModel.findByPk(FULL)).not.toBeNull();
  });

  it("refuses one a team is imported into, started or not", async () => {
    await importTeam(FULL);
    for (const dryRun of [true, false]) {
      expect(await report("competitions", FULL, { dryRun })).toEqual({
        deleted: false, errors: [`verseny ${FULL}: 1 résztvevő van importálva ebbe a versenybe, így nem törölhető`],
      });
    }
    expect(await CompetitionModel.findByPk(FULL)).not.toBeNull();
  });

  it("refuses one held in code alone", async () => {
    const [inCode] = registry.competitions.keys();
    expect(await report("competitions", inCode))
      .toEqual({ deleted: false, errors: [`verseny ${inCode}: a kódban tárolt verseny nem törölhető`] });
  });

  it("deletes the database's copy of one held in code, teams imported or not, and serves the code's again", async () => {
    const [[inCode, inCodeConfig]] = registry.competitions;
    await CompetitionModel.create({ id: inCode, body: { ...inCodeConfig, advancingPoints: 99 }, createdBy: null });
    await importTeam(inCode);
    expect(await report("competitions", inCode, { dryRun: true })).toEqual({ deleted: false, errors: [] });
    expect(await CompetitionModel.findByPk(inCode)).not.toBeNull();
    expect(await report("competitions", inCode)).toEqual({ deleted: true, errors: [] });
    expect(await CompetitionModel.findByPk(inCode)).toBeNull();
    const served = await fetch(`http://127.0.0.1:${port}/team/admin/competitions/${inCode}`, { headers: admin });
    expect(await served.json()).toMatchObject({ storedIn: "code", competition: inCodeConfig });
  });

  it("answers 404 for an id no one holds, and asks for the organisers' login", async () => {
    expect((await del("competitions", "zzzzzzzzzz--nincs")).status).toBe(404);
    const anonymous = await fetch(`http://127.0.0.1:${port}/team/admin/competitions/${FULL}`, { method: "DELETE" });
    expect(anonymous.status).toBe(401);
    expect(await CompetitionModel.findByPk(FULL)).not.toBeNull();
  });
});

describe("deleting a problem", () => {
  it("refuses one a relay uses, naming every competition using it", async () => {
    for (const dryRun of [true, false]) {
      expect(await report("problems", KOCKAK, { dryRun })).toEqual({
        deleted: false, errors: [`feladat ${KOCKAK}: ezek a versenyek használják, így nem törölhető: ${RELAY_ONLY}, ${FULL}`],
      });
    }
    expect(await ProblemModel.findByPk(KOCKAK)).not.toBeNull();
  });

  it("deletes one once its relay drops it, which alone leaves it stored", async () => {
    const problems = relay.problems.filter(({ problemId }) => problemId !== PAROS);
    await CompetitionModel.update({ body: { ...sample.competitions[FULL], relay: { ...relay, problems } } },
      { where: { id: FULL } });
    expect(await ProblemModel.findByPk(PAROS)).not.toBeNull();

    expect(await report("problems", PAROS, { dryRun: true })).toEqual({ deleted: false, errors: [] });
    expect(await ProblemModel.findByPk(PAROS)).not.toBeNull();
    expect(await report("problems", PAROS)).toEqual({ deleted: true, errors: [] });
    expect(await ProblemModel.findByPk(PAROS)).toBeNull();
    expect((await fetch(`http://127.0.0.1:${port}/team/admin/problems/${PAROS}`, { headers: admin })).status).toBe(404);
  });

  it("deletes one whose competition is deleted", async () => {
    expect((await report("competitions", FULL)).deleted).toBe(true);
    expect(await report("problems", PAROS)).toEqual({ deleted: true, errors: [] });
  });

  describe("held in code", () => {
    // Held in Hungarian alone, and used by a relay in code.
    const inCodeProblem = [...registry.problems.values()].find(problem => problem.content.en === undefined);
    if (inCodeProblem === undefined) throw new Error("The code holds a problem in Hungarian alone");
    const { id: inCode, ...body } = inCodeProblem;
    const copy = { ...body, answer: inCodeProblem.answer + 1 };

    it("refuses one held in code alone", async () => {
      expect(await report("problems", inCode))
        .toEqual({ deleted: false, errors: [`feladat ${inCode}: a kódban tárolt feladat nem törölhető`] });
    });

    it("deletes the database's copy, used or not, and serves the code's again", async () => {
      await ProblemModel.create({ id: inCode, body: copy, createdBy: null });
      expect(await report("problems", inCode)).toEqual({ deleted: true, errors: [] });
      expect(await ProblemModel.findByPk(inCode)).toBeNull();
      const served = await fetch(`http://127.0.0.1:${port}/team/admin/problems/${inCode}`, { headers: admin });
      expect(await served.json()).toMatchObject({ storedIn: "code", problem: inCodeProblem });
    });

    it("refuses to delete the copy where the code's would leave a relay with no text in its languages", async () => {
      const english = "zzzzzzzzzz--angol";
      await ProblemModel.create({ id: inCode, body: { ...copy, content: { ...copy.content, en: { problemText: "How many?" } } },
        createdBy: null });
      await CompetitionModel.create({
        id: english, createdBy: null,
        body: { ...sample.competitions[FULL], languages: ["en"], relay: { ...relay, problems: [{ problemId: inCode, points: 3 }] } },
      });
      expect(await report("problems", inCode))
        .toEqual({ deleted: false, errors: [`feladat ${inCode}: nem maradna szövege a verseny nyelvén (angol): ${english}`] });
      expect(await ProblemModel.findByPk(inCode)).not.toBeNull();
    });
  });

  it("answers 404 for an id no one holds, and asks for the organisers' login", async () => {
    expect((await del("problems", "zzzzzzzzzz--nincs")).status).toBe(404);
    const anonymous = await fetch(`http://127.0.0.1:${port}/team/admin/problems/${PAROS}`, { method: "DELETE" });
    expect(anonymous.status).toBe(401);
  });
});
