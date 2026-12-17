import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Bundle } from "problem-bank";
import { registry } from "problem-bank/all";
import type { CompetitionConfig, Problem } from "schemas";
import { importBundle } from "./bundle_import";
import { createCompetition } from "./competition_edit";
import type { ContentSources } from "./database_sources";
import { openContentSources } from "./database_sources";
import { ProblemModel } from "./model";
import { copyIdFor, ownProblemFor } from "./problem_copy";
import { adminProblemView } from "./problem_edit";
import { searchProblems } from "./problem_search";
import { startTestDatabase } from "./test_database";

// A writer other than the organisers (#573) uses an organiser's problem as its
// own copy, and sees its own problems and the organisers' alone, with the
// uses its own competitions make of them.

const sample = JSON.parse(readFileSync(
  join(__dirname, "..", "..", "..", "..", "packages", "problem-bank", "fixtures", "sample-bundle.json"), "utf8",
)) as Bundle;
const PAROS = "roow9oo75t--csomag-paros";
const IN_CODE = "k5g58wuf6h--minta-korongok";
const ORGANISERS_COMPETITION = "aqvco71pta--csomag-teljes";
const [ONE, OTHER] = ["writer:one", "writer:other"];
const OWN = "0wn0wn0wn0--sajat";
const OWN_COMPETITION = "0wnc0mpet0--sajat";

/** What `searchProblems` finds, none for a competition it does not know. */
const found = async (...args: Parameters<typeof searchProblems>) => (await searchProblems(...args))?.problems ?? [];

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
  const problem: Problem = { id: OWN, answer: 1, content: { hu: { problemText: "Saját" } } };
  const competition: CompetitionConfig = {
    id: OWN_COMPETITION, languages: ["hu"], metadata: { kind: "other", label: { hu: "Saját" } },
    relay: { durationMinutes: 60, problems: [{ problemId: OWN, points: 1 }] },
  };
  expect((await createCompetition(database.teams, { competition, problems: [problem] }, sources,
    { dryRun: false, createdBy: ONE })).written).toBe(true);
});

describe("copyIdFor", () => {
  it("is one id per writer and source, keeping the source's slug, in the shape every id has", () => {
    expect(copyIdFor(ONE, PAROS)).toBe(copyIdFor(ONE, PAROS));
    expect(copyIdFor(ONE, PAROS)).not.toBe(copyIdFor(OTHER, PAROS));
    expect(copyIdFor(ONE, PAROS)).toMatch(/^[0-9a-z]{10}--csomag-paros$/);
  });
});

describe("ownProblemFor", () => {
  it("writes the writer's copy of an organiser's problem once, and answers it after", async () => {
    for (const source of [PAROS, IN_CODE]) {
      const made = await ownProblemFor(database.teams, source, sources, ONE);
      expect(made).toMatchObject({ created: true, errors: [], problem: { id: copyIdFor(ONE, source) } });
      expect(made?.problem?.content).toEqual((sources.problems.get(source) ?? sample.problems[source]).content);
      expect((await ProblemModel.findByPk(copyIdFor(ONE, source)))?.createdBy).toBe(ONE);
      expect(await ownProblemFor(database.teams, source, sources, ONE)).toMatchObject({ created: false, problem: made?.problem });
    }
  });

  it("answers the writer's own problem as it is, and another writer's as no one's", async () => {
    expect(await ownProblemFor(database.teams, OWN, sources, ONE)).toMatchObject({ created: false, problem: { id: OWN } });
    expect(await ownProblemFor(database.teams, OWN, sources, OTHER)).toBeUndefined();
    expect(await ownProblemFor(database.teams, "nincsilyen--feladat", sources, ONE)).toBeUndefined();
  });
});

describe("searchProblems for a writer other than the organisers", () => {
  it("finds its own problems, first, and the organisers', the ones it copied as the copy, and no other writer's", async () => {
    await ownProblemFor(database.teams, PAROS, sources, ONE);
    const problems = await found({ q: "" }, sources, ONE);
    expect(problems.slice(0, 2).map(({ problem, owner }) => [problem.id, owner]).sort())
      .toEqual([[OWN, "own"], [copyIdFor(ONE, PAROS), "own"]].sort());
    expect(problems.map(({ problem }) => problem.id)).not.toContain(PAROS);
    const usedIn = async (writer: string) =>
      (await found({ q: "csomag" }, sources, writer)).flatMap(({ uses }) => uses.map(({ competitionId }) => competitionId));
    expect(problems.find(({ problem }) => problem.id === OWN)?.uses.map(({ competitionId }) => competitionId))
      .toEqual([OWN_COMPETITION]);
    // The organisers' competitions are every writer's to see, another writer's not.
    expect(await usedIn(OTHER)).toContain(ORGANISERS_COMPETITION);
    expect(await usedIn(OTHER)).not.toContain(OWN_COMPETITION);

    const other = (await found({ q: "csomag" }, sources, OTHER)).map(({ problem }) => problem.id);
    expect(other).toContain(PAROS);
    expect(other).not.toContain(OWN);
    expect(other).not.toContain(copyIdFor(ONE, PAROS));
    expect(await searchProblems({ competition: OWN_COMPETITION }, sources, OTHER)).toBeUndefined();
    // The organisers' relay in its order, the writer's copy in its source's place.
    expect((await found({ competition: ORGANISERS_COMPETITION }, sources, ONE)).map(({ problem }) => problem.id)[0])
      .toBe(copyIdFor(ONE, PAROS));
    expect((await found({ competition: ORGANISERS_COMPETITION }, sources, OTHER)).map(({ problem }) => problem.id)[0])
      .toBe(PAROS);
  });

  it("narrows to whose the problems are, which the organisers' search is never told", async () => {
    expect((await found({ owner: "own" }, sources, ONE)).map(({ problem }) => problem.id)).toEqual([OWN]);
    const organisers = await found({ owner: "organisers" }, sources, ONE);
    expect(organisers.every(({ owner }) => owner === "organisers")).toBe(true);
    expect((await found({ q: "" }, sources, null)).every(({ owner }) => owner === undefined)).toBe(true);
  });
});

describe("adminProblemView for a writer other than the organisers", () => {
  it("opens its own problem and the organisers', with its uses and the organisers', and no other writer's", async () => {
    expect(await adminProblemView(OWN, sources, ONE)).toMatchObject({ owner: "own", uses: [{ competitionId: OWN_COMPETITION }] });
    expect(await adminProblemView(PAROS, sources, ONE)).toMatchObject({ owner: "organisers",
      uses: [expect.objectContaining({ competitionId: ORGANISERS_COMPETITION })], startedTeams: 0 });
    expect(await adminProblemView(OWN, sources, OTHER)).toBeUndefined();
    const organisers = await adminProblemView(PAROS, sources, null);
    expect(organisers?.uses).toContainEqual(expect.objectContaining({ competitionId: ORGANISERS_COMPETITION }));
    expect(organisers).not.toHaveProperty("owner");
  });
});
