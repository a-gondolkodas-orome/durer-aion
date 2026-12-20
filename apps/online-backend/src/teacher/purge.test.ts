import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Bundle } from "problem-bank";
import { Op } from "sequelize";
import { registry } from "problem-bank/all";
import type { CompetitionConfig } from "schemas";
import { importBundle } from "../server/bundle_import";
import { openContentSources, type ContentSources } from "../server/database_sources";
import { CompetitionModel, CompetitionWindowModel, ImageUploadModel, ProblemModel, TeamModel } from "../server/model";
import { startTestDatabase } from "../server/test_database";
import { openTeacherTable, TeacherModel, teacherAuthor } from "./model";
import { purgeExpiredTeams, purgeTeachers } from "./purge";

// The purge against PGlite (#573): it removes one teacher's rows, or every
// teacher's and their table, and nothing of anyone else's.

const sample = JSON.parse(readFileSync(
  join(__dirname, "..", "..", "..", "..", "packages", "problem-bank", "fixtures", "sample-bundle.json"), "utf8",
)) as Bundle;
const ORGANISERS_COMPETITION = "aqvco71pta--csomag-teljes";
const ORGANISERS_PROBLEM = "roow9oo75t--csomag-paros";

const ANNA = "11111111-1111-4111-8111-111111111111";
const BELA = "22222222-2222-4222-8222-222222222222";

let database: Awaited<ReturnType<typeof startTestDatabase>>;
let sources: ContentSources;

beforeAll(async () => {
  database = await startTestDatabase();
  sources = await openContentSources(database.teams, registry);
}, 30_000);

afterAll(async () => {
  await database?.stop();
});

beforeEach(async () => {
  // An `all` purge drops the table; this puts it back.
  await openTeacherTable(database.teams.sequelize);
  await database.reset();
  expect((await importBundle(database.teams, sample, sources)).written).toBe(true);
  await teacher(ANNA, "Kovács Anna");
  await teacher(BELA, "Nagy Béla");
});

async function teacher(id: string, name: string, revoked = true) {
  await TeacherModel.create({ id, name, tokenHash: `hash-${id}`, revokedAt: revoked ? new Date() : null });
}

/** A teacher's problem and a competition of theirs whose relay names it, a
 *  window set for it and a team that started its relay. */
async function work(teacherId: string, slug: string) {
  const createdBy = teacherAuthor(teacherId);
  const organisers = await CompetitionModel.findByPk(ORGANISERS_COMPETITION, { rejectOnEmpty: true });
  const problem = await ProblemModel.findByPk(ORGANISERS_PROBLEM, { rejectOnEmpty: true });
  const problemId = `${slug}p0000--feladat`;
  const competitionId = `${slug}c0000--verseny`;
  await ProblemModel.create({ id: problemId, body: problem.body, createdBy });
  const body: Omit<CompetitionConfig, "id"> = { ...organisers.body, relay: { ...relayOf(organisers), problems: [{ problemId, points: 3 }] } };
  await CompetitionModel.create({ id: competitionId, body, createdBy });
  await CompetitionWindowModel.create({ competitionId, opensAt: "2026-12-01T10:00:00+01:00", closesAt: null });
  const matchID = `match-${slug}`;
  await database.db.createMatch(matchID, { initialState: {} as never, metadata: { gameName: "relay", players: {} } as never });
  const teamId = randomUUID();
  const digit = slug[0] === "a" ? "1" : slug[0] === "b" ? "2" : "3";
  await database.teams.insertTeam({
    teamname: `Csapat ${slug}`, competitionId, email: "", other: "",
    teamId, joinCode: `${digit.repeat(3)}-${digit.repeat(4)}-${digit.repeat(3)}`, credentials: randomUUID(),
  });
  await TeamModel.update({ relayMatchID: matchID }, { where: { teamId } });
  await ImageUploadModel.create({ key: `teacher/${teacherId}/${slug}.png`, bytes: 10 });
  return { problemId, competitionId, matchID, teamId };
}

function relayOf({ id, body }: CompetitionModel) {
  if (body.relay === undefined) throw new Error(`${id} has no relay`);
  return body.relay;
}

const ids = async (model: typeof CompetitionModel | typeof ProblemModel) =>
  (await (model as typeof CompetitionModel).findAll({ attributes: ["id"], order: [["id", "ASC"]] })).map(({ id }) => id);
const matchExists = async (id: string) => (await database.db.fetch(id, { metadata: true })).metadata !== undefined;

describe("purgeTeachers", () => {
  it("removes one teacher's competitions, problems, windows, teams, matches and row, and no one else's", async () => {
    const anna = await work(ANNA, "aaaaa");
    const bela = await work(BELA, "bbbbb");
    const competitionsBefore = await ids(CompetitionModel);

    const report = await purgeTeachers(database.teams, { teacherId: ANNA }, { dryRun: false });

    expect(report).toEqual({
      purged: true,
      errors: [],
      teachers: [{ id: ANNA, name: "Kovács Anna" }],
      competitions: [anna.competitionId],
      problems: [anna.problemId],
      teams: 1,
      matches: 1,
      imageFolders: [`teacher/${ANNA}/`],
    });
    expect(await ids(CompetitionModel)).toEqual(competitionsBefore.filter(id => id !== anna.competitionId));
    expect(await ProblemModel.findByPk(anna.problemId)).toBeNull();
    expect(await ProblemModel.findByPk(bela.problemId)).not.toBeNull();
    expect(await ProblemModel.findByPk(ORGANISERS_PROBLEM)).not.toBeNull();
    expect(await CompetitionWindowModel.findByPk(anna.competitionId)).toBeNull();
    expect(await CompetitionWindowModel.findByPk(bela.competitionId)).not.toBeNull();
    expect(await TeamModel.findByPk(anna.teamId)).toBeNull();
    expect(await TeamModel.findByPk(bela.teamId)).not.toBeNull();
    expect(await matchExists(anna.matchID)).toBe(false);
    expect(await matchExists(bela.matchID)).toBe(true);
    expect((await TeacherModel.findAll()).map(({ id }) => id)).toEqual([BELA]);
  });

  it("removes nothing on a dry run, and reports the same", async () => {
    const anna = await work(ANNA, "aaaaa");
    const report = await purgeTeachers(database.teams, { teacherId: ANNA }, { dryRun: true });
    expect(report).toMatchObject({ purged: false, errors: [], competitions: [anna.competitionId], problems: [anna.problemId], teams: 1, matches: 1 });
    expect(await CompetitionModel.findByPk(anna.competitionId)).not.toBeNull();
    expect(await TeamModel.findByPk(anna.teamId)).not.toBeNull();
    expect(await matchExists(anna.matchID)).toBe(true);
    expect(await TeacherModel.findByPk(ANNA)).not.toBeNull();
  });

  it("refuses a teacher who is not revoked, and an id no teacher has", async () => {
    const carla = "33333333-3333-4333-8333-333333333333";
    await teacher(carla, "Szabó Carla", false);
    await work(carla, "ccccc");
    const active = await purgeTeachers(database.teams, { teacherId: carla }, { dryRun: false });
    expect(active.purged).toBe(false);
    expect(active.errors).toEqual([expect.stringMatching(/not revoked/)]);
    expect(await CompetitionModel.findByPk("cccccc0000--verseny")).not.toBeNull();

    for (const teacherId of ["44444444-4444-4444-8444-444444444444", "not-a-uuid"]) {
      expect((await purgeTeachers(database.teams, { teacherId }, { dryRun: false })).errors)
        .toEqual([`No teacher has the id ${teacherId}.`]);
    }
  });

  it("refuses while a competition it keeps names a problem it would delete", async () => {
    const anna = await work(ANNA, "aaaaa");
    const organisers = await CompetitionModel.findByPk(ORGANISERS_COMPETITION, { rejectOnEmpty: true });
    const relay = relayOf(organisers);
    await organisers.update({ body: { ...organisers.body, relay: { ...relay, problems: [...relay.problems, { problemId: anna.problemId, points: 1 }] } } });

    const report = await purgeTeachers(database.teams, { teacherId: ANNA }, { dryRun: false });
    expect(report.errors).toEqual([`Competition ${ORGANISERS_COMPETITION}, which stays, names ${anna.problemId}, which would be deleted.`]);
    expect(await ProblemModel.findByPk(anna.problemId)).not.toBeNull();
  });

  it("with all, removes every teacher's rows and drops their table", async () => {
    await work(ANNA, "aaaaa");
    await work(BELA, "bbbbb");
    const organisersBefore = (await CompetitionModel.findAll({ where: { createdBy: null } })).length;

    const report = await purgeTeachers(database.teams, "all", { dryRun: false });

    expect(report).toMatchObject({ purged: true, errors: [], teams: 2, matches: 2 });
    expect(report.teachers.map(({ id }) => id)).toEqual([ANNA, BELA]);
    expect(report.imageFolders).toEqual([`teacher/${ANNA}/`, `teacher/${BELA}/`]);
    expect(await CompetitionModel.count()).toBe(organisersBefore);
    expect(await ProblemModel.count({ where: { createdBy: { [Op.ne]: null } } })).toBe(0);
    expect(await database.teams.sequelize.getQueryInterface().tableExists("Teachers")).toBe(false);
    // A database without the table, as after the purge, is nothing to purge.
    expect(await purgeTeachers(database.teams, "all", { dryRun: false })).toMatchObject({ purged: true, errors: [], teachers: [] });
  });
});

describe("purgeExpiredTeams", () => {
  /** The moment `months` after the team's import, give or take `minutes`. */
  async function after(teamId: string, months: number, minutes: number) {
    const { createdAt } = await TeamModel.findByPk(teamId, { rejectOnEmpty: true });
    const at = new Date(createdAt);
    at.setMonth(at.getMonth() + months);
    return new Date(at.getTime() + minutes * 60_000);
  }

  it("keeps a teacher's team just under three months old", async () => {
    const anna = await work(ANNA, "aaaaa");

    expect(await purgeExpiredTeams(database.teams, await after(anna.teamId, 3, -1))).toBe(0);

    expect(await TeamModel.findByPk(anna.teamId)).not.toBeNull();
    expect(await matchExists(anna.matchID)).toBe(true);
  });

  it("deletes every teacher's team just over three months old, with its matches, and keeps their competitions", async () => {
    const anna = await work(ANNA, "aaaaa");
    const bela = await work(BELA, "bbbbb");

    expect(await purgeExpiredTeams(database.teams, await after(bela.teamId, 3, 1))).toBe(2);

    for (const { teamId, matchID, competitionId } of [anna, bela]) {
      expect(await TeamModel.findByPk(teamId)).toBeNull();
      expect(await matchExists(matchID)).toBe(false);
      expect(await CompetitionModel.findByPk(competitionId)).not.toBeNull();
    }
  });

  it("never deletes an organisers' team", async () => {
    const teamId = randomUUID();
    await database.teams.insertTeam({
      teamname: "Szervezők csapata", competitionId: ORGANISERS_COMPETITION, email: "", other: "",
      teamId, joinCode: "444-4444-444", credentials: randomUUID(),
    });

    expect(await purgeExpiredTeams(database.teams, await after(teamId, 120, 0))).toBe(0);

    expect(await TeamModel.findByPk(teamId)).not.toBeNull();
  });
});
