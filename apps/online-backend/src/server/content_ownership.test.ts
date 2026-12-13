import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Bundle } from "problem-bank";
import { registry } from "problem-bank/all";
import type { CompetitionConfig, Problem } from "schemas";
import { importBundle } from "./bundle_import";
import { createCompetition, deleteCompetition, writeCompetition } from "./competition_edit";
import type { ContentSources } from "./database_sources";
import { exportBundle, openContentSources } from "./database_sources";
import { CompetitionModel, ProblemModel } from "./model";
import { deleteProblem, writeProblem } from "./problem_edit";
import { startTestDatabase } from "./test_database";

// What a writer other than the organisers relies on (#573): the rows it
// creates are stored as its own, and it changes, deletes and names only its
// own, as the organisers do only theirs.

const sample = JSON.parse(readFileSync(
  join(__dirname, "..", "..", "..", "..", "packages", "problem-bank", "fixtures", "sample-bundle.json"), "utf8",
)) as Bundle;
const PAROS = "roow9oo75t--csomag-paros";
const SAMPLE_COMPETITION = "903xajr9et--csomag-valto";
const NEW_ID = "n3wc0mpet1--uj-verseny";
const OTHER_ID = "n3wc0mpet2--masik-verseny";
const fresh: Problem = { id: "n3wpr0b1em--uj-feladat", answer: 7, content: { hu: { problemText: "Mennyi $3 + 4$?" } } };
const competition = (...problemIds: string[]): CompetitionConfig => ({
  id: NEW_ID,
  languages: ["hu"],
  relay: { durationMinutes: 60, problems: problemIds.map(problemId => ({ problemId, points: 3 })) },
  metadata: { kind: "other", label: { hu: "Próba" } },
});
const missing = (id: string) => [expect.stringMatching(new RegExp(`\\(${id}\\) nem létezik$`))];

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

/** The author's competition `NEW_ID`, whose relay uses `fresh`, written as theirs. */
async function authorsCompetition() {
  const body = { competition: competition(fresh.id), problems: [fresh] };
  expect((await createCompetition(database.teams, body, sources, { dryRun: false, createdBy: "szerzo" })).written)
    .toBe(true);
}

describe("the author", () => {
  it("is stored with the competition and the problems a creation writes, and is null without one", async () => {
    await authorsCompetition();
    expect((await CompetitionModel.findByPk(NEW_ID))?.createdBy).toBe("szerzo");
    expect((await ProblemModel.findByPk(fresh.id))?.createdBy).toBe("szerzo");

    const organisers = { competition: { ...competition(PAROS), id: OTHER_ID } };
    expect((await createCompetition(database.teams, organisers, sources, { dryRun: false, createdBy: null })).written).toBe(true);
    expect((await CompetitionModel.findByPk(OTHER_ID))?.createdBy).toBeNull();
  });

  it("is stored with the new problems a change writes", async () => {
    await authorsCompetition();
    const added: Problem = { ...fresh, id: "n3wpr0b1e2--masodik" };
    const changed = { competition: competition(fresh.id, added.id), problems: [added] };
    expect((await writeCompetition(database.teams, NEW_ID, changed, sources, { dryRun: false, createdBy: "szerzo" }))
      ?.written).toBe(true);
    expect((await ProblemModel.findByPk(added.id))?.createdBy).toBe("szerzo");
  });

  it("writes nothing in a dry run", async () => {
    const body = { competition: competition(fresh.id), problems: [fresh] };
    const report = await createCompetition(database.teams, body, sources, { dryRun: true, createdBy: "szerzo" });
    expect(report).toMatchObject({ written: false, errors: [] });
    expect(await CompetitionModel.findByPk(NEW_ID)).toBeNull();
    expect(await ProblemModel.findByPk(fresh.id)).toBeNull();
  });
});

describe("a competition someone else wrote", () => {
  it("is, to another author, as one no one holds, and stays as it is", async () => {
    await authorsCompetition();
    const changed = { competition: { ...competition(fresh.id), languages: ["hu", "en"] } };
    expect(await writeCompetition(database.teams, NEW_ID, changed, sources, { dryRun: false, createdBy: "masik" }))
      .toBeUndefined();
    expect(await deleteCompetition(database.teams, NEW_ID, sources, { dryRun: false, createdBy: "masik" }))
      .toBeUndefined();
    expect((await CompetitionModel.findByPk(NEW_ID))?.body.languages).toEqual(["hu"]);

    // The organisers' own, held in the database or in code, are not an author's either.
    const sampleBody = { competition: { ...sample.competitions[SAMPLE_COMPETITION], id: SAMPLE_COMPETITION } };
    expect(await writeCompetition(database.teams, SAMPLE_COMPETITION, sampleBody, sources,
      { dryRun: false, createdBy: "szerzo" })).toBeUndefined();
    const [inCode, config] = [...sources.competitions][0];
    expect(await writeCompetition(database.teams, inCode, { competition: config }, sources,
      { dryRun: false, createdBy: "szerzo" })).toBeUndefined();
  });

  it("is refused to the organisers by name, and stays as it is", async () => {
    await authorsCompetition();
    const refusal = [expect.stringMatching(/más hozta létre, csak ő módosíthatja$/)];
    const changed = await writeCompetition(database.teams, NEW_ID, { competition: competition(fresh.id) }, sources,
      { dryRun: false, createdBy: null });
    expect(changed).toMatchObject({ written: false, errors: refusal });
    expect(await deleteCompetition(database.teams, NEW_ID, sources, { dryRun: false, createdBy: null }))
      .toEqual({ deleted: false, errors: refusal });
    expect(await CompetitionModel.findByPk(NEW_ID)).not.toBeNull();
  });

  it("is not written over when it changes hands after the owner is first read", async () => {
    await authorsCompetition();
    // The read before the transaction sees the row as another author's, as
    // it would if the row were replaced between that read and the write.
    const stale = await CompetitionModel.findByPk(NEW_ID);
    if (stale === null) throw new Error(`${NEW_ID} was not written`);
    stale.createdBy = "masik";
    vi.spyOn(CompetitionModel, "findByPk").mockResolvedValueOnce(stale);
    const changed = { competition: { ...competition(fresh.id), languages: ["hu", "en"] } };
    expect(await writeCompetition(database.teams, NEW_ID, changed, sources, { dryRun: false, createdBy: "masik" }))
      .toBeUndefined();
    expect((await CompetitionModel.findByPk(NEW_ID))?.body.languages).toEqual(["hu"]);
  });

  it("is deleted by its author", async () => {
    await authorsCompetition();
    expect(await deleteCompetition(database.teams, NEW_ID, sources, { dryRun: false, createdBy: "szerzo" }))
      .toEqual({ deleted: true, errors: [] });
  });
});

describe("the problems a relay names", () => {
  it("are, for an author, only their own: another's is refused as one that does not exist", async () => {
    const organisers = await createCompetition(database.teams, { competition: competition(PAROS) }, sources,
      { dryRun: false, createdBy: "szerzo" });
    expect(organisers.errors).toEqual(missing(PAROS));

    const [inCode] = [...sources.problems.keys()].filter(id => !(id in sample.problems));
    const fromCode = await createCompetition(database.teams, { competition: competition(inCode) }, sources,
      { dryRun: false, createdBy: "szerzo" });
    expect(fromCode.errors).toEqual(missing(inCode));

    await authorsCompetition();
    const othersCompetition = { competition: { ...competition(fresh.id), id: OTHER_ID } };
    expect((await createCompetition(database.teams, othersCompetition, sources, { dryRun: false, createdBy: "masik" })).errors)
      .toEqual(missing(fresh.id));
    expect(await CompetitionModel.findByPk(OTHER_ID)).toBeNull();
  });

  it("may be the author's own problem in another of their competitions", async () => {
    await authorsCompetition();
    const second = { competition: { ...competition(fresh.id), id: OTHER_ID } };
    expect((await createCompetition(database.teams, second, sources, { dryRun: false, createdBy: "szerzo" })).written)
      .toBe(true);
  });

  it("are, for the organisers, not an author's: refused by name", async () => {
    await authorsCompetition();
    const { relay, ...rest } = structuredClone(sample.competitions[SAMPLE_COMPETITION]);
    const problems = [...relay?.problems ?? [], { problemId: fresh.id, points: 3 }];
    const changed = { competition: { ...rest, id: SAMPLE_COMPETITION, relay: { durationMinutes: 60, ...relay, problems } } };
    const report = await writeCompetition(database.teams, SAMPLE_COMPETITION, changed, sources, { dryRun: false, createdBy: null });
    expect(report?.errors).toEqual([expect.stringMatching(
      new RegExp(`^feladat ${fresh.id}: ezt a feladatot más hozta létre, a szervezők versenye nem használhatja$`))]);
    expect(report?.written).toBe(false);
  });
});

describe("a problem someone else wrote", () => {
  const edited = { problem: { ...fresh, answer: 8 } };

  it("is, to another author, as one no one holds, and stays as it is", async () => {
    await authorsCompetition();
    expect(await writeProblem(database.teams, fresh.id, edited, sources, { dryRun: false, createdBy: "masik" }))
      .toBeUndefined();
    expect(await deleteProblem(database.teams, fresh.id, sources, { dryRun: false, createdBy: "masik" }))
      .toBeUndefined();
    const organisers = { problem: { ...sample.problems[PAROS], id: PAROS } };
    expect(await writeProblem(database.teams, PAROS, organisers, sources, { dryRun: false, createdBy: "szerzo" }))
      .toBeUndefined();
    expect((await ProblemModel.findByPk(fresh.id))?.body.answer).toBe(7);
  });

  it("is refused to the organisers by name, and stays as it is", async () => {
    await authorsCompetition();
    const refusal = [`feladat ${fresh.id}: ezt a feladatot más hozta létre, csak ő módosíthatja`];
    expect(await writeProblem(database.teams, fresh.id, edited, sources, { dryRun: false, createdBy: null }))
      .toMatchObject({ written: false, errors: refusal });
    expect(await deleteProblem(database.teams, fresh.id, sources, { dryRun: false, createdBy: null }))
      .toEqual({ deleted: false, errors: refusal });
    expect((await ProblemModel.findByPk(fresh.id))?.body.answer).toBe(7);
  });

  it("is changed by its author", async () => {
    await authorsCompetition();
    expect((await writeProblem(database.teams, fresh.id, edited, sources, { dryRun: false, createdBy: "szerzo" }))
      ?.written).toBe(true);
    expect((await ProblemModel.findByPk(fresh.id))?.body.answer).toBe(8);
  });
});

describe("a bundle", () => {
  it("overwrites none of an author's rows, and names none of their problems", async () => {
    await authorsCompetition();
    const overwriting: Bundle = { ...sample, competitions: {}, problems: { [fresh.id]: { content: fresh.content, answer: 8 } } };
    expect((await importBundle(database.teams, overwriting, sources)).errors)
      .toEqual([`feladat ${fresh.id}: ezt a feladatot más hozta létre, csak ő módosíthatja`]);

    const { languages, relay, metadata } = competition(fresh.id);
    const naming: Bundle = { ...sample, competitions: { [OTHER_ID]: { languages, relay, metadata } }, problems: {} };
    expect((await importBundle(database.teams, naming, sources)).errors)
      .toEqual([`feladat ${fresh.id}: ezt a feladatot más hozta létre, a szervezők versenye nem használhatja`]);
    expect((await ProblemModel.findByPk(fresh.id))?.body.answer).toBe(7);
    expect(await CompetitionModel.findByPk(OTHER_ID)).toBeNull();
  });

  it("is exported with the organisers' rows alone", async () => {
    await authorsCompetition();
    const exported = await exportBundle(sources);
    expect(Object.keys(exported.competitions)).toEqual(Object.keys(sample.competitions).sort());
    expect(Object.keys(exported.problems)).toEqual(Object.keys(sample.problems).sort());
  });
});
