import { createRegistry } from "problem-bank";
import type { CompetitionConfig, Problem } from "schemas";
import { deleteCompetition, writeCompetition } from "./competition_edit";
import {
  type ContentSources, competitionsAsStored, competitionsStoredIn, openContentSources, problemsStoredIn,
} from "./database_sources";
import { CompetitionModel, ProblemModel } from "./model";
import { ownProblemFor } from "./problem_copy";
import { adminProblemView, deleteProblem, writeProblem } from "./problem_edit";
import { searchProblems } from "./problem_search";
import { startTestDatabase } from "./test_database";

// An archived competition and its problems are the code's alone: nothing the
// database holds of them is served, and none of it is written.

const PROBLEM = "aaaaaaaaaa--regi";
const COMPETITION = "bbbbbbbbbb--regi";
const OPEN_PROBLEM = "cccccccccc--uj";
const OPEN_COMPETITION = "dddddddddd--uj";

const bank = (problemId: string, competitionId: string) => ({
  problems: { [problemId]: { answer: 7, content: { hu: { problemText: "Kódbeli szöveg" } } } },
  competitions: {
    [competitionId]: {
      languages: ["hu" as const],
      relay: { durationMinutes: 60, problems: [{ problemId, points: 3 }] },
      metadata: { kind: "other" as const, label: { hu: "Kódbeli" } },
    },
  },
});
const registry = createRegistry([bank(OPEN_PROBLEM, OPEN_COMPETITION)], [bank(PROBLEM, COMPETITION)]);
const problem: Problem = { ...bank(PROBLEM, COMPETITION).problems[PROBLEM], id: PROBLEM };
const competition: CompetitionConfig = { ...bank(PROBLEM, COMPETITION).competitions[COMPETITION], id: COMPETITION };

const save = { dryRun: false, createdBy: null };
let database: Awaited<ReturnType<typeof startTestDatabase>>;
let sources: ContentSources;

/** Copies of both, edited before they were archived. */
async function storeEdited() {
  const { id: problemId, ...problemBody } = problem;
  const { id: competitionId, ...competitionBody } = competition;
  await ProblemModel.create({ id: problemId, body: { ...problemBody, answer: 8 }, createdBy: null });
  await CompetitionModel.create({ id: competitionId, body: { ...competitionBody, advancingPoints: 5 }, createdBy: null });
}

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
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("a copy in the database of an archived competition or problem", () => {
  beforeEach(storeEdited);

  it("is not served", async () => {
    expect(await sources.competitionSource.getCompetition(COMPETITION)).toEqual(competition);
    expect((await sources.competitionSource.listCompetitions()).filter(({ id }) => id === COMPETITION)).toEqual([competition]);
    expect(await sources.problemSource.getProblems([PROBLEM])).toEqual(new Map([[PROBLEM, problem]]));
  });

  it("is not shown on the admin page either, which marks both as archived", async () => {
    expect((await competitionsAsStored(sources)).filter(({ id }) => id === COMPETITION)).toEqual([competition]);
    expect(await competitionsStoredIn([COMPETITION], sources)).toEqual(new Map([[COMPETITION, "archive"]]));
    expect(await problemsStoredIn([PROBLEM], sources)).toEqual(new Map([[PROBLEM, "archive"]]));
    expect(await adminProblemView(PROBLEM, sources, null)).toMatchObject({ problem, storedIn: "archive", inCode: undefined });
    expect((await searchProblems({ q: PROBLEM }, sources, null))?.problems)
      .toEqual([expect.objectContaining({ problem, storedIn: "archive" })]);
  });

  it("is not what a teacher's copy is made of", async () => {
    expect((await ownProblemFor(database.teams, PROBLEM, sources, "teacher:one"))?.problem?.answer).toBe(problem.answer);
  });

  it("is warned of as the server starts", async () => {
    const warned = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    await openContentSources(database.teams, registry);
    for (const id of [PROBLEM, COMPETITION]) {
      expect(warned).toHaveBeenCalledWith(expect.stringMatching(`${id} .*archived`));
    }
  });
});

it("asks the database for no problem of an archived relay", async () => {
  const asked = vi.spyOn(ProblemModel, "findAll");
  await sources.competitionSource.getCompetition(COMPETITION);
  expect(asked).not.toHaveBeenCalled();
  await sources.competitionSource.listCompetitions();
  // The open relay's own.
  expect(asked).toHaveBeenCalledTimes(1);
});

it("refuses a change and a delete of either, in a dry run too, and writes nothing", async () => {
  for (const dryRun of [true, false]) {
    const options = { dryRun, createdBy: null };
    const refused = { written: false, errors: [expect.stringContaining("archivált")] };
    expect(await writeProblem(database.teams, PROBLEM, { problem: { ...problem, answer: 8 } }, sources, options))
      .toMatchObject(refused);
    expect(await writeCompetition(database.teams, COMPETITION, { competition: { ...competition, advancingPoints: 5 } },
      sources, options)).toMatchObject(refused);
    expect(await deleteProblem(database.teams, PROBLEM, sources, options))
      .toEqual({ deleted: false, errors: refused.errors });
    expect(await deleteCompetition(database.teams, COMPETITION, sources, options))
      .toEqual({ deleted: false, errors: refused.errors });
  }
  expect(await ProblemModel.count()).toBe(0);
  expect(await CompetitionModel.count()).toBe(0);
});

it("still takes a start window for an archived competition", async () => {
  const startWindow = { opensAt: "2099-01-01T14:00+01:00" };
  expect(await writeCompetition(database.teams, COMPETITION, { competition: { ...competition, startWindow } }, sources, save))
    .toMatchObject({ written: true, errors: [] });
  expect((await database.teams.competitionWindows()).get(COMPETITION)).toMatchObject(startWindow);
  expect(await CompetitionModel.count()).toBe(0);
});
