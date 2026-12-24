import * as http from "node:http";
import type { AddressInfo } from "node:net";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import Koa from "koa";
import Router from "@koa/router";
import type { Server } from "boardgame.io";
import type { Bundle } from "problem-bank";
import { registry } from "problem-bank/all";
import type { CompetitionConfig, Problem } from "schemas";
import { ADMIN_USER, requireAdmin } from "../server/admin_session";
import { importBundle } from "../server/bundle_import";
import type { CompetitionWriteReport } from "../server/competition_edit";
import type { ContentSources } from "../server/database_sources";
import { openContentSources } from "../server/database_sources";
import { CompetitionModel, ProblemModel } from "../server/model";
import { copyIdFor } from "../server/problem_copy";
import type { ProblemSearchView } from "../server/problem_search";
import { startTestDatabase } from "../server/test_database";
import { HUNGARIAN_ONLY_ERROR, NO_ADVANCING_POINTS_ERROR, NO_FINISH_MESSAGE_ERROR, NO_STRATEGY_ERROR, OTHER_KIND_ONLY_ERROR, TEACHER_COMPETITION_LIMIT, TEACHER_PROBLEM_LIMIT } from "./editing";
import { PracticeLinkModel, teacherAuthor, teacherAuthorName } from "./model";
import type { PracticeLinkView, PracticeSetView } from "./practice";
import type { ImageUploads } from "../server/image_upload";
import { configureTeacherAccounts } from "./routes";

// A teacher's competitions and problems over HTTP against PGlite (#573): each
// teacher works on their own alone, and uses an organiser's problem as their
// own copy of it.

const sample = JSON.parse(readFileSync(
  join(__dirname, "..", "..", "..", "..", "packages", "problem-bank", "fixtures", "sample-bundle.json"), "utf8",
)) as Bundle;
/** The organisers' problems: one in the database, one in code, and a
 *  competition of theirs using the first. */
const PAROS = "roow9oo75t--csomag-paros";
const IN_CODE = "k5g58wuf6h--minta-korongok";
const ORGANISERS_COMPETITION = "aqvco71pta--csomag-teljes";
/** The second problem of the organisers' competition's relay, after `PAROS`. */
const KOCKAK = "10iqp4vy6b--csomag-kockak";
const PASSWORD = "pw";
const admin = { authorization: `Basic ${btoa(`${ADMIN_USER}:${PASSWORD}`)}`, "content-type": "application/json" };

let database: Awaited<ReturnType<typeof startTestDatabase>>;
let sources: ContentSources;
let server: http.Server;
let port: number;
let router: Router<Koa.DefaultState, Server.AppCtx>;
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
  router = new Router<Koa.DefaultState, Server.AppCtx>();
  // With uploads, so the sweep below meets POST /teacher/images too.
  const images: ImageUploads = { prefix: "dev/", store: { put: () => Promise.resolve() } };
  await configureTeacherAccounts(router, database.teams, sources, requireAdmin(PASSWORD), images);
  app.use(router.routes());
  handle = app.callback();
  await database.reset();
  expect((await importBundle(database.teams, sample, sources)).written).toBe(true);
});

const url = (path: string) => `http://127.0.0.1:${port}${path}`;

/** A teacher issued a link and logged in with it: requests as them. */
async function teacher(name: string) {
  const issued = await fetch(url("/team/admin/teachers"), { method: "POST", headers: admin, body: JSON.stringify({ name }) });
  const { teacher: { id }, token } = await issued.json() as { teacher: { id: string }, token: string };
  const login = await fetch(url("/teacher/login"),
    { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }) });
  const cookie = login.headers.get("set-cookie")?.split(";")[0] ?? "";
  const request = async (method: string, path: string, body?: unknown) => await fetch(url(path), {
    method,
    headers: { cookie, ...body === undefined ? {} : { "content-type": "application/json" } },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return {
    author: teacherAuthor(id),
    request,
    json: async <T>(method: string, path: string, body?: unknown, status = 200): Promise<T> => {
      const response = await request(method, path, body);
      expect(response.status, `${method} ${path}`).toBe(status);
      return await response.json() as T;
    },
  };
}

const fresh = (id: string): Problem => ({ id, answer: 7, content: { hu: { problemText: "Mennyi $3 + 4$?" } } });
const competition = (id: string, ...problemIds: string[]): CompetitionConfig => ({
  id,
  languages: ["hu"],
  relay: { durationMinutes: 60, problems: problemIds.map(problemId => ({ problemId, points: 3 })) },
  metadata: { kind: "other", label: { hu: "Próba" } },
});
const A_COMPETITION = "aaaaaaaaaa--anna-versenye";
const A_PROBLEM = "aaaaaaaaab--anna-feladata";

/** Teacher A with a competition of hers, using a problem of hers. */
async function annaWithCompetition() {
  const anna = await teacher("Anna");
  const created = await anna.json<CompetitionWriteReport>("POST", "/teacher/competitions",
    { competition: competition(A_COMPETITION, A_PROBLEM), problems: [fresh(A_PROBLEM)] });
  expect(created).toMatchObject({ written: true, errors: [] });
  return anna;
}

it("asks for a teacher's session on every teacher route but the login, the logout and a practice link", async () => {
  const open = ["/teacher/login", "/teacher/logout", "/teacher/practice/:token"];
  const teacherRoutes = router.stack.filter(layer => layer.path.startsWith("/teacher/") && !open.includes(layer.path));
  expect(teacherRoutes.length).toBeGreaterThan(10);
  for (const layer of teacherRoutes) {
    const response = await fetch(url(layer.path.replace(/:\w+/g, "x")), { method: layer.methods.find(m => m !== "HEAD") });
    expect(response.status, `${layer.methods.join(",")} ${layer.path}`).toBe(401);
  }
});

describe("competitions", () => {
  it("are created as the teacher's, listed and served to them, and to no other teacher", async () => {
    const anna = await annaWithCompetition();
    expect((await CompetitionModel.findByPk(A_COMPETITION))?.createdBy).toBe(anna.author);
    expect((await ProblemModel.findByPk(A_PROBLEM))?.createdBy).toBe(anna.author);
    expect(await anna.json<{ id: string }[]>("GET", "/teacher/competitions")).toEqual([
      expect.objectContaining({ id: A_COMPETITION, storedIn: "database" }),
    ]);
    const page = await anna.json<{ competition: CompetitionConfig }>("GET", `/teacher/competitions/${A_COMPETITION}`);
    expect(page.competition).toEqual(competition(A_COMPETITION, A_PROBLEM));

    const bela = await teacher("Béla");
    expect(await bela.json("GET", "/teacher/competitions")).toEqual([]);
    expect((await bela.request("GET", `/teacher/competitions/${A_COMPETITION}`)).status).toBe(404);
    expect((await bela.request("PUT", `/teacher/competitions/${A_COMPETITION}`,
      { competition: competition(A_COMPETITION, A_PROBLEM) })).status).toBe(404);
    expect((await bela.request("DELETE", `/teacher/competitions/${A_COMPETITION}`)).status).toBe(404);
    expect(await CompetitionModel.findByPk(A_COMPETITION)).not.toBeNull();
  });

  it("are not the organisers' to a teacher, nor one held in code", async () => {
    const anna = await teacher("Anna");
    const [inCode] = registry.competitions.keys();
    for (const id of [ORGANISERS_COMPETITION, inCode]) {
      expect((await anna.request("GET", `/teacher/competitions/${id}`)).status).toBe(404);
      expect((await anna.request("PUT", `/teacher/competitions/${id}`, { competition: competition(id, A_PROBLEM) })).status).toBe(404);
      expect((await anna.request("DELETE", `/teacher/competitions/${id}`)).status).toBe(404);
    }
  });

  it("are changed and deleted by their teacher", async () => {
    const anna = await annaWithCompetition();
    const changed = { ...competition(A_COMPETITION, A_PROBLEM), metadata: { kind: "other", label: { hu: "Más" } } };
    expect(await anna.json("PUT", `/teacher/competitions/${A_COMPETITION}`, { competition: changed }))
      .toMatchObject({ written: true });
    expect(await anna.json("DELETE", `/teacher/competitions/${A_COMPETITION}`)).toEqual({ deleted: true, errors: [] });
    expect(await CompetitionModel.findByPk(A_COMPETITION)).toBeNull();
  });

  it("are Hungarian relays of the Egyéb kind: anything more is refused, created or changed", async () => {
    const anna = await annaWithCompetition();
    const round = { kind: "competition", edition: 19, round: "online", category: "C" } as const;
    const strategy = { durationMinutes: 30, gameId: "19o-c" };
    const otherKind = { ...competition("bbbbbbbbbb--anna-masik", A_PROBLEM), metadata: round };
    const base = competition("bbbbbbbbbb--anna-masik", A_PROBLEM);
    const withGame = { ...base, strategy };
    const refusals = [
      [otherKind, OTHER_KIND_ONLY_ERROR],
      [withGame, NO_STRATEGY_ERROR],
      [{ ...base, languages: ["hu", "en"] }, HUNGARIAN_ONLY_ERROR],
      [{ ...base, languages: ["en"] }, HUNGARIAN_ONLY_ERROR],
      [{ ...base, advancingPoints: 40 }, NO_ADVANCING_POINTS_ERROR],
      [{ ...base, finishMessage: { hu: "Köszönjük!" } }, NO_FINISH_MESSAGE_ERROR],
    ] as const;
    for (const [refused, error] of refusals) {
      expect(await anna.json("POST", "/teacher/competitions", { competition: refused }))
        .toMatchObject({ written: false, errors: [error] });
      expect(await anna.json("PUT", `/teacher/competitions/${A_COMPETITION}`, { competition: { ...refused, id: A_COMPETITION } }))
        .toMatchObject({ written: false, errors: [error] });
    }
    expect(await CompetitionModel.count({ where: { createdBy: anna.author } })).toBe(1);
    const stored = await anna.json<{ competition: CompetitionConfig }>("GET", `/teacher/competitions/${A_COMPETITION}`);
    expect(stored.competition).toEqual(competition(A_COMPETITION, A_PROBLEM));
  });

  it("name only the teacher's own problems: an organiser's, in the database or in code, or another teacher's not", async () => {
    const anna = await annaWithCompetition();
    const bela = await teacher("Béla");
    for (const named of [PAROS, IN_CODE, A_PROBLEM]) {
      const report = await bela.json<CompetitionWriteReport>("POST", "/teacher/competitions",
        { competition: competition("bbbbbbbbbb--bela-versenye", named) });
      expect(report.written).toBe(false);
      expect(report.errors).toEqual([expect.stringMatching(new RegExp(`${named}.* nem létezik$`))]);
    }
    expect(await anna.json("GET", "/teacher/competitions")).toHaveLength(1);
  });

  it("stop at the teacher's limit", async () => {
    const anna = await teacher("Anna");
    const body = sample.competitions[ORGANISERS_COMPETITION];
    await CompetitionModel.bulkCreate(Array.from({ length: TEACHER_COMPETITION_LIMIT }, (_, index) =>
      ({ id: `${String(index).padStart(10, "0")}--sok`, body, createdBy: anna.author })));
    const report = await anna.json<CompetitionWriteReport>("POST", "/teacher/competitions",
      { competition: competition(A_COMPETITION, A_PROBLEM), problems: [fresh(A_PROBLEM)] });
    expect(report).toMatchObject({ written: false, errors: [expect.stringContaining(`${TEACHER_COMPETITION_LIMIT}`)] });
    expect(await CompetitionModel.findByPk(A_COMPETITION)).toBeNull();
  });
});

describe("a problem in no relay yet", () => {
  it("is created as the teacher's, listed and used by their relay, and seen by no other teacher", async () => {
    const anna = await teacher("Anna");
    expect(await anna.json("POST", "/teacher/problems?dryRun=1", { problem: fresh(A_PROBLEM) }))
      .toEqual({ written: false, errors: [], warnings: [], startedTeams: 0, uses: [] });
    expect(await ProblemModel.findByPk(A_PROBLEM)).toBeNull();
    expect(await anna.json("POST", "/teacher/problems", { problem: fresh(A_PROBLEM) })).toMatchObject({ written: true, errors: [] });
    expect((await ProblemModel.findByPk(A_PROBLEM))?.createdBy).toBe(anna.author);
    const own = await anna.json<ProblemSearchView>("GET", "/teacher/problems?owner=own");
    expect(own.problems).toEqual([expect.objectContaining({ problem: fresh(A_PROBLEM), uses: [] })]);
    expect(await anna.json("POST", "/teacher/competitions", { competition: competition(A_COMPETITION, A_PROBLEM) }))
      .toMatchObject({ written: true });
    expect((await (await teacher("Béla")).request("GET", `/teacher/problems/${A_PROBLEM}`)).status).toBe(404);
  });

  it("is found by its name as typed, which only its slug keeps", async () => {
    const anna = await teacher("Anna");
    const id = "bbbbbbbbbb--haromszog-terulete";
    expect(await anna.json("POST", "/teacher/problems", { problem: fresh(id) })).toMatchObject({ written: true });
    const found = async (q: string) =>
      (await anna.json<ProblemSearchView>("GET", `/teacher/problems?owner=own&q=${encodeURIComponent(q)}`))
        .problems.map(({ problem }) => problem.id);
    expect(await found("Háromszög területe")).toEqual([id]);
    expect(await found("háromszög t")).toEqual([id]);
    expect(await found("Háromszög kerülete")).toEqual([]);
    expect(await found("???")).toEqual([]);
  });

  it("is refused where it breaks the rules or its id is taken, whoever holds it", async () => {
    const anna = await annaWithCompetition();
    const refusals: [unknown, RegExp][] = [
      [{ problem: { ...fresh("bbbbbbbbbb--uj"), answer: 10_000 } }, /9999/],
      [{ problem: { ...fresh("bbbbbbbbbb--uj"), content: {} } }, /bbbbbbbbbb--uj/],
      [{ problem: fresh("rossz azonosito") }, /rossz azonosito/],
      [{ problem: fresh(A_PROBLEM) }, /adatbázisban már egy feladaté/],
      [{ problem: fresh(ORGANISERS_COMPETITION) }, /már egy versenyé/],
      [{ problem: fresh(IN_CODE) }, /kódban már egy feladaté/],
      [{}, /azonosítója nem szöveg/],
    ];
    const before = await ProblemModel.count();
    for (const [body, error] of refusals) {
      const report = await anna.json<CompetitionWriteReport>("POST", "/teacher/problems", body);
      expect(report.written).toBe(false);
      expect(report.errors.join(" ")).toMatch(error);
    }
    expect(await ProblemModel.count()).toBe(before);
  });
});

describe("an organiser's problem", () => {
  it("is used as the teacher's own copy, one per teacher, which a relay then names", async () => {
    const anna = await teacher("Anna");
    for (const source of [PAROS, IN_CODE]) {
      const first = await anna.json<{ problem: Problem, created: boolean }>("POST", "/teacher/problems/own", { copyOf: source });
      expect(first).toMatchObject({ created: true, errors: [] });
      expect(first.problem.id).toBe(copyIdFor(anna.author, source));
      expect(first.problem.id).toMatch(new RegExp(`--${source.split("--")[1]}$`));
      expect((await ProblemModel.findByPk(first.problem.id))?.createdBy).toBe(anna.author);
      // Again, and the copy answered is the same, as the teacher left it.
      expect(await anna.json("POST", "/teacher/problems/own", { copyOf: source }))
        .toMatchObject({ created: false, problem: { id: first.problem.id } });
    }
    const relay = competition(A_COMPETITION, copyIdFor(anna.author, PAROS), copyIdFor(anna.author, IN_CODE));
    expect(await anna.json("POST", "/teacher/competitions", { competition: relay })).toMatchObject({ written: true });
    // A copy does not follow its source, nor keep it from being deleted.
    expect(await ProblemModel.findByPk(PAROS)).not.toBeNull();

    const bela = await teacher("Béla");
    expect((await bela.json<{ problem: Problem }>("POST", "/teacher/problems/own", { copyOf: PAROS })).problem.id)
      .not.toBe(copyIdFor(anna.author, PAROS));
  });

  it("is answered as itself when it is the teacher's own, and as no one's when another teacher's", async () => {
    const anna = await annaWithCompetition();
    expect(await anna.json("POST", "/teacher/problems/own", { copyOf: A_PROBLEM }))
      .toMatchObject({ created: false, problem: { id: A_PROBLEM } });
    const bela = await teacher("Béla");
    expect((await bela.request("POST", "/teacher/problems/own", { copyOf: A_PROBLEM })).status).toBe(404);
    expect((await bela.request("POST", "/teacher/problems/own", { copyOf: "nincsilyen--feladat" })).status).toBe(404);
    expect((await bela.request("POST", "/teacher/problems/own", {})).status).toBe(400);
  });

  it("is copied no more at the teacher's limit, though a copy made before is still answered", async () => {
    const anna = await teacher("Anna");
    const made = await anna.json<{ problem: Problem }>("POST", "/teacher/problems/own", { copyOf: PAROS });
    await ProblemModel.bulkCreate(Array.from({ length: TEACHER_PROBLEM_LIMIT }, (_, index) =>
      ({ id: `${String(index).padStart(10, "0")}--sok`, body: fresh("x"), createdBy: anna.author })));
    expect(await anna.json("POST", "/teacher/problems/own", { copyOf: IN_CODE }))
      .toEqual({ created: false, errors: [expect.stringContaining(`${TEACHER_PROBLEM_LIMIT}`)] });
    expect(await anna.json("POST", "/teacher/problems/own", { copyOf: PAROS })).toMatchObject({ problem: made.problem });
    expect(await anna.json("POST", "/teacher/problems", { problem: fresh(A_PROBLEM) }))
      .toMatchObject({ written: false, errors: [expect.stringContaining(`${TEACHER_PROBLEM_LIMIT}`)] });
  });
});

describe("the picker", () => {
  it("lists the teacher's problems first, then the organisers', each a copy has replaced once, and no other teacher's", async () => {
    const anna = await annaWithCompetition();
    const copy = copyIdFor(anna.author, PAROS);
    await anna.json("POST", "/teacher/problems/own", { copyOf: PAROS });
    const bela = await teacher("Béla");
    await bela.json("POST", "/teacher/competitions",
      { competition: competition("bbbbbbbbbb--bela-versenye", "bbbbbbbbbc--bela-feladata"), problems: [fresh("bbbbbbbbbc--bela-feladata")] });

    const { problems } = await anna.json<ProblemSearchView>("GET", "/teacher/problems?q=");
    const ids = problems.map(({ problem }) => problem.id);
    expect(ids.slice(0, 2).sort()).toEqual([A_PROBLEM, copy].sort());
    expect(problems.slice(0, 2).map(({ owner }) => owner)).toEqual(["own", "own"]);
    expect(problems.slice(2).every(({ owner }) => owner === "organisers")).toBe(true);
    expect(ids).not.toContain(PAROS);
    expect(ids).not.toContain("bbbbbbbbbc--bela-feladata");
    // The organisers' competitions are seen too.
    const kockak = await anna.json<ProblemSearchView>("GET", "/teacher/problems?q=kockak");
    expect(kockak.problems.find(({ problem }) => problem.id === KOCKAK)?.uses)
      .toContainEqual(expect.objectContaining({ competitionId: ORGANISERS_COMPETITION, position: 2 }));

    const inCode = await anna.json<ProblemSearchView>("GET", "/teacher/problems?q=korongok");
    expect(inCode.problems).toContainEqual(expect.objectContaining({ problem: expect.objectContaining({ id: IN_CODE }), owner: "organisers" }));
    const own = await anna.json<ProblemSearchView>("GET", "/teacher/problems?owner=own");
    expect(own.problems.map(({ problem }) => problem.id).sort()).toEqual([A_PROBLEM, copy].sort());
    const ofCompetition = await anna.json<ProblemSearchView>("GET", `/teacher/problems?competition=${A_COMPETITION}`);
    expect(ofCompetition.problems.map(({ problem }) => problem.id)).toEqual([A_PROBLEM]);
    // An organisers' relay in its order, the teacher's copy in its source's place.
    const ofOrganisers = await anna.json<ProblemSearchView>("GET", `/teacher/problems?competition=${ORGANISERS_COMPETITION}`);
    expect(ofOrganisers.problems.map(({ problem }) => problem.id)).toEqual([copy, KOCKAK]);
    expect((await anna.request("GET", "/teacher/problems?competition=bbbbbbbbbb--bela-versenye")).status).toBe(404);
  });

  it("filters by the teacher's competitions and the organisers', marked so, and no other teacher's", async () => {
    const anna = await annaWithCompetition();
    const bela = await teacher("Béla");
    await bela.json("POST", "/teacher/competitions",
      { competition: competition("bbbbbbbbbb--bela-versenye", "bbbbbbbbbc--bela-feladata"), problems: [fresh("bbbbbbbbbc--bela-feladata")] });
    const listed = await anna.json<{ id: string, byOrganisers: boolean }[]>("GET", "/teacher/picker-competitions");
    const byOrganisers = new Map(listed.map(({ id, byOrganisers }) => [id, byOrganisers]));
    expect(byOrganisers.get(ORGANISERS_COMPETITION)).toBe(true);
    expect(byOrganisers.get([...registry.competitions.keys()][0] ?? "")).toBe(true);
    expect(byOrganisers.get(A_COMPETITION)).toBe(false);
    expect(byOrganisers.has("bbbbbbbbbb--bela-versenye")).toBe(false);
  });
});

it("names a teacher's createdBy for the organisers' page of a competition, and no other", async () => {
  const anna = await teacher("Anna");
  expect(await teacherAuthorName(anna.author)).toBe("Anna (tanár)");
  expect(await teacherAuthorName(teacherAuthor("00000000-0000-4000-8000-000000000000"))).toBeUndefined();
  expect(await teacherAuthorName("writer:other")).toBeUndefined();
});

describe("a problem's own page", () => {
  it("shows the teacher their problem and the organisers', with their uses and the organisers', and another teacher's not", async () => {
    const anna = await annaWithCompetition();
    expect(await anna.json("GET", `/teacher/problems/${A_PROBLEM}`))
      .toMatchObject({ owner: "own", uses: [expect.objectContaining({ competitionId: A_COMPETITION })] });
    expect(await anna.json("GET", `/teacher/problems/${PAROS}`)).toMatchObject({ owner: "organisers",
      uses: [expect.objectContaining({ competitionId: ORGANISERS_COMPETITION, position: 1 })], startedTeams: 0 });
    expect(await anna.json("GET", `/teacher/problems/${IN_CODE}`)).toMatchObject({ owner: "organisers",
      uses: expect.arrayContaining([expect.objectContaining({ competitionId: "903xajr9et--csomag-valto" })]) });
    const bela = await teacher("Béla");
    expect((await bela.request("GET", `/teacher/problems/${A_PROBLEM}`)).status).toBe(404);
  });

  it("changes and deletes the teacher's own problem alone", async () => {
    const anna = await annaWithCompetition();
    const changed = { problem: { ...fresh(A_PROBLEM), answer: 8 } };
    expect(await anna.json("PUT", `/teacher/problems/${A_PROBLEM}`, changed)).toMatchObject({ written: true });
    // In a relay of hers, so it stays.
    expect(await anna.json("DELETE", `/teacher/problems/${A_PROBLEM}`)).toMatchObject({ deleted: false });

    const copy = (await anna.json<{ problem: Problem }>("POST", "/teacher/problems/own", { copyOf: IN_CODE })).problem.id;
    expect(await anna.json("DELETE", `/teacher/problems/${copy}`)).toEqual({ deleted: true, errors: [] });

    for (const id of [PAROS, IN_CODE]) {
      expect((await anna.request("PUT", `/teacher/problems/${id}`, { problem: { ...fresh(id) } })).status).toBe(404);
      expect((await anna.request("DELETE", `/teacher/problems/${id}`)).status).toBe(404);
    }
    const bela = await teacher("Béla");
    expect((await bela.request("PUT", `/teacher/problems/${A_PROBLEM}`, changed)).status).toBe(404);
    expect((await bela.request("DELETE", `/teacher/problems/${A_PROBLEM}`)).status).toBe(404);
    expect((await ProblemModel.findByPk(A_PROBLEM))?.body.answer).toBe(8);
  });
});

describe("a practice link", () => {
  const LINK = `/teacher/competitions/${A_COMPETITION}/practice-link`;
  /** As a student opens it, with no session. */
  const open = async (token: string | null) => await fetch(url(`/teacher/practice/${token}`));

  it("opens the relay with its answers to anyone, once its teacher turns practice on", async () => {
    const anna = await annaWithCompetition();
    expect(await anna.json("GET", LINK)).toEqual({ token: null });
    expect(await anna.json("GET", "/teacher/competitions")).toEqual([expect.objectContaining({ id: A_COMPETITION, practiceToken: null })]);
    const { token } = await anna.json<PracticeLinkView>("PUT", LINK);
    expect(token).toMatch(/^[\w-]{22}$/);
    expect(await anna.json("GET", LINK)).toEqual({ token });
    expect(await anna.json("GET", "/teacher/competitions")).toEqual([expect.objectContaining({ id: A_COMPETITION, practiceToken: token })]);
    // On already, it keeps the link the students have.
    expect(await anna.json("PUT", LINK)).toEqual({ token });

    const response = await open(token);
    expect(response.status).toBe(200);
    expect(await response.json() as PracticeSetView).toEqual({
      competition: {
        id: A_COMPETITION, languages: ["hu"], byOrganisers: false,
        relay: { durationMinutes: 60, problemPoints: [3] },
        metadata: { kind: "other", label: { hu: "Próba" } },
      },
      problems: [{ problemText: { hu: "Mennyi $3 + 4$?" }, answer: 7, points: 3, url: { hu: "" } }],
    });
  });

  it("opens nothing once turned off, and turned on again is a new link", async () => {
    const anna = await annaWithCompetition();
    const { token } = await anna.json<PracticeLinkView>("PUT", LINK);
    expect(await anna.json("DELETE", LINK)).toEqual({ token: null });
    const closed = await open(token);
    expect(closed.status).toBe(404);
    expect(await closed.json()).toMatchObject({ code: "UNKNOWN_PRACTICE_LINK" });
    const again = await anna.json<PracticeLinkView>("PUT", LINK);
    expect(again.token).not.toBe(token);
    expect((await open(again.token)).status).toBe(200);
    expect((await open(token)).status).toBe(404);
  });

  it("is only the competition's own teacher's to see and turn on or off", async () => {
    const anna = await annaWithCompetition();
    const { token } = await anna.json<PracticeLinkView>("PUT", LINK);
    const bela = await teacher("Béla");
    for (const method of ["GET", "PUT", "DELETE"]) {
      expect((await bela.request(method, LINK)).status, method).toBe(404);
      expect((await anna.request(method, `/teacher/competitions/${ORGANISERS_COMPETITION}/practice-link`)).status, method).toBe(404);
    }
    expect((await open(token)).status).toBe(200);
    expect(await PracticeLinkModel.count()).toBe(1);
  });

  it("goes with its competition: one made anew under the same id starts with practice off", async () => {
    const anna = await annaWithCompetition();
    const { token } = await anna.json<PracticeLinkView>("PUT", LINK);
    expect(await anna.json("DELETE", `/teacher/competitions/${A_COMPETITION}`)).toMatchObject({ deleted: true });
    expect((await open(token)).status).toBe(404);
    await anna.json("POST", "/teacher/competitions", { competition: competition(A_COMPETITION, A_PROBLEM) });
    expect(await anna.json("GET", LINK)).toEqual({ token: null });
    expect((await open(token)).status).toBe(404);
  });

  it("opens nothing once its teacher is revoked", async () => {
    const anna = await annaWithCompetition();
    const { token } = await anna.json<PracticeLinkView>("PUT", LINK);
    const id = anna.author.replace("teacher:", "");
    const revoked = await fetch(url(`/team/admin/teachers/${id}/revoke`), { method: "POST", headers: admin });
    expect(revoked.status).toBe(200);
    expect((await open(token)).status).toBe(404);
  });
});
