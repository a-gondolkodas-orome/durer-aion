import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Bundle } from "problem-bank";
import { registry } from "problem-bank/all";
import type { CompetitionConfig, Problem, ProblemSource } from "schemas";
import { importBundle } from "./bundle_import";
import { createCompetition, writeCompetition } from "./competition_edit";
import type { ContentSources } from "./database_sources";
import { openContentSources } from "./database_sources";
import { CompetitionModel, ProblemModel } from "./model";
import { startTestDatabase } from "./test_database";

// What a caller other than the organisers' routes relies on when it writes a
// competition: the author the new rows are stored with, and a problem source
// narrower than the server's limiting what the relay may name.

const sample = JSON.parse(readFileSync(
  join(__dirname, "..", "..", "..", "..", "packages", "problem-bank", "fixtures", "sample-bundle.json"), "utf8",
)) as Bundle;
const PAROS = "roow9oo75t--csomag-paros";
const KOCKAK = "10iqp4vy6b--csomag-kockak";
const NEW_ID = "n3wc0mpet1--uj-verseny";
const fresh: Problem = { id: "n3wpr0b1em--uj-feladat", answer: 7, content: { hu: { problemText: "Mennyi $3 + 4$?" } } };
const competition = (...problemIds: string[]): CompetitionConfig => ({
  id: NEW_ID,
  languages: ["hu"],
  relay: { durationMinutes: 60, problems: problemIds.map(problemId => ({ problemId, points: 3 })) },
  metadata: { kind: "other", label: { hu: "Próba" } },
});

let database: Awaited<ReturnType<typeof startTestDatabase>>;
let sources: ContentSources;

beforeAll(async () => {
  vi.stubEnv("BOT_CREDENTIALS", "bot-credentials-for-this-test");
  database = await startTestDatabase();
  sources = await openContentSources(database.teams, registry);
}, 30_000);

afterAll(async () => {
  await database?.stop();
  vi.unstubAllEnvs();
});

beforeEach(async () => {
  await database.reset();
  expect((await importBundle(database.teams, sample, sources)).written).toBe(true);
});

/** The server's sources, serving only the `allowed` problems. */
function servingOnly(...allowed: string[]): ContentSources {
  const problemSource: ProblemSource = {
    getProblems: async ids => await sources.problemSource.getProblems([...ids].filter(id => allowed.includes(id))),
  };
  return { ...sources, problemSource };
}

describe("the author", () => {
  it("is stored with the competition and the problems a creation writes, and is null without one", async () => {
    const body = { competition: competition(fresh.id, PAROS), problems: [fresh] };
    expect((await createCompetition(database.teams, body, sources, { dryRun: false, createdBy: "szerzo" })).written)
      .toBe(true);
    expect((await CompetitionModel.findByPk(NEW_ID))?.createdBy).toBe("szerzo");
    expect((await ProblemModel.findByPk(fresh.id))?.createdBy).toBe("szerzo");
    // Of a problem the relay only names, the author stays whoever wrote it.
    expect((await ProblemModel.findByPk(PAROS))?.createdBy).toBeNull();

    const other = { competition: { ...competition(PAROS), id: "n3wc0mpet2--masik" } };
    expect((await createCompetition(database.teams, other, sources, { dryRun: false })).written).toBe(true);
    expect((await CompetitionModel.findByPk(other.competition.id))?.createdBy).toBeNull();
  });

  it("is stored with the new problems a change writes, and leaves the competition's own", async () => {
    await createCompetition(database.teams, { competition: competition(PAROS) }, sources,
      { dryRun: false, createdBy: "szerzo" });
    const changed = { competition: competition(PAROS, fresh.id), problems: [fresh] };
    expect((await writeCompetition(database.teams, NEW_ID, changed, sources, { dryRun: false, createdBy: "masik" }))
      ?.written).toBe(true);
    expect((await ProblemModel.findByPk(fresh.id))?.createdBy).toBe("masik");
    expect((await CompetitionModel.findByPk(NEW_ID))?.createdBy).toBe("szerzo");
  });
});

describe("a narrower problem source", () => {
  it("refuses a relay naming a problem it does not serve, on creation and on change, and writes nothing", async () => {
    const narrow = servingOnly(PAROS);
    const created = await createCompetition(database.teams, { competition: competition(PAROS, KOCKAK) }, narrow,
      { dryRun: false });
    expect(created.written).toBe(false);
    expect(created.errors).toEqual([expect.stringMatching(new RegExp(`${KOCKAK}.* nem létezik$`))]);
    expect(await CompetitionModel.findByPk(NEW_ID)).toBeNull();

    expect((await createCompetition(database.teams, { competition: competition(PAROS) }, narrow, { dryRun: false }))
      .written).toBe(true);
    const changed = await writeCompetition(database.teams, NEW_ID, { competition: competition(PAROS, KOCKAK) }, narrow,
      { dryRun: false });
    expect(changed?.errors).toEqual([expect.stringMatching(new RegExp(`${KOCKAK}.* nem létezik$`))]);
    expect((await CompetitionModel.findByPk(NEW_ID))?.body.relay?.problems).toEqual(competition(PAROS).relay?.problems);
  });

  it("still lets the relay name the new problems it brings", async () => {
    const body = { competition: competition(fresh.id), problems: [fresh] };
    expect((await createCompetition(database.teams, body, servingOnly(), { dryRun: false })).written).toBe(true);
  });
});
