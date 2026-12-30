import axios, { AxiosInstance } from "axios";
import type { EditorRepository } from "common-frontend";
import { RealClientRepository } from "./client-repository";
import { RealTeacherRepository } from "./teacher-repository";

/** Every call sent, and the client's timeout when it was. */
function fakeAxios() {
  const calls: { method: string, url: string, body?: unknown }[] = [];
  const send = (method: string) => (url: string, body?: unknown) => {
    calls.push({ method, url, ...(body !== undefined && { body }) });
    return Promise.resolve({ data: { url: "https://kepek.example/a.png" } });
  };
  vi.spyOn(axios, "create").mockReturnValue(
    { get: send("get"), post: send("post"), put: send("put"), delete: send("delete") } as unknown as AxiosInstance);
  return calls;
}

afterEach(() => { vi.restoreAllMocks(); });

const competition = { id: "aqvco71pta--csomag-teljes" };
const change = { competition, problems: {} } as unknown as Parameters<EditorRepository["saveCompetition"]>[0];
const problem = { id: "10iqp4vy6b--csomag-kockak", answer: 27, content: { hu: { problemText: "Hány?" } } };

// The editors read either repository alike (#573), so the routes differ by
// where they are mounted alone.
describe.each([
  ["an organiser's", "/team/admin", () => new RealClientRepository()],
  ["a teacher's", "/teacher", () => new RealTeacherRepository()],
] as const)("%s editors", (_, root, repository) => {
  test("ask for competitions", async () => {
    const calls = fakeAxios();
    const repo: EditorRepository = repository();

    await repo.getCompetitions();
    await repo.getCompetition(competition.id);
    await repo.saveCompetition(change, { dryRun: true });
    await repo.saveCompetition(change, { dryRun: false });
    await repo.createCompetition(change, { dryRun: true });
    await repo.createCompetition(change, { dryRun: false });
    await repo.deleteCompetition(competition.id);

    expect(calls).toStrictEqual([
      { method: "get", url: `${root}/competitions` },
      { method: "get", url: `${root}/competitions/${competition.id}` },
      { method: "put", url: `${root}/competitions/${competition.id}?dryRun=1`, body: change },
      { method: "put", url: `${root}/competitions/${competition.id}`, body: change },
      { method: "post", url: `${root}/competitions?dryRun=1`, body: change },
      { method: "post", url: `${root}/competitions`, body: change },
      { method: "delete", url: `${root}/competitions/${competition.id}` },
    ]);
  });

  test("ask for problems", async () => {
    const calls = fakeAxios();
    const repo: EditorRepository = repository();

    await repo.searchProblems({ q: "" });
    await repo.searchProblems({ q: "két kocka & 1", competition: competition.id });
    await repo.getProblem(problem.id);
    await repo.saveProblem(problem, { dryRun: true });
    await repo.saveProblem(problem, { dryRun: false });
    await repo.deleteProblem(problem.id);

    expect(calls).toStrictEqual([
      { method: "get", url: `${root}/problems?q=` },
      { method: "get", url: `${root}/problems?q=k%C3%A9t+kocka+%26+1&competition=${competition.id}` },
      { method: "get", url: `${root}/problems/${problem.id}` },
      { method: "put", url: `${root}/problems/${problem.id}?dryRun=1`, body: { problem } },
      { method: "put", url: `${root}/problems/${problem.id}`, body: { problem } },
      { method: "delete", url: `${root}/problems/${problem.id}` },
    ]);
  });

  test("upload an image as the route's one `file` field, and answer its URL", async () => {
    const calls = fakeAxios();
    const repo: EditorRepository = repository();
    const file = new File(["png"], "a.png");

    await repo.getImageUploadSettings();
    expect(await repo.uploadImage(file)).toBe("https://kepek.example/a.png");

    expect(calls).toMatchObject([
      { method: "get", url: `${root}/images` },
      { method: "post", url: `${root}/images` },
    ]);
    expect((calls[1].body as FormData).get("file")).toBe(file);
  });
});

describe("what the two editors ask differently", () => {
  test("the organisers narrow a problem search by where it is stored, a teacher by whose it is", async () => {
    const calls = fakeAxios();

    await new RealClientRepository().searchProblems({ q: "a", stored: "database" });
    await new RealTeacherRepository().searchProblems({ q: "a", owner: "own" });

    expect(calls.map(({ url }) => url)).toStrictEqual([
      "/team/admin/problems?q=a&stored=database",
      "/teacher/problems?q=a&owner=own",
    ]);
  });

  test("a teacher's picker has competitions of its own to offer, and no strategy game", async () => {
    const calls = fakeAxios();

    await new RealClientRepository().getPickerCompetitions();
    await new RealClientRepository().getStrategyGameIds();
    await new RealTeacherRepository().getPickerCompetitions();
    expect(await new RealTeacherRepository().getStrategyGameIds()).toStrictEqual([]);

    expect(calls.map(({ url }) => url)).toStrictEqual([
      "/team/admin/competitions", "/team/admin/strategy-games", "/teacher/picker-competitions",
    ]);
  });
});

test("a teacher's team import goes to their own route, and waits longer than nginx does", async () => {
  const calls = fakeAxios();
  const file = new File(["Teamname\n"], "teams.tsv");

  await new RealTeacherRepository().importTeams(file);

  expect(calls).toMatchObject([{ method: "put", url: "/teacher/teams/import" }]);
  expect((calls[0].body as FormData).get("file")).toBe(file);
  expect(vi.mocked(axios.create).mock.calls.at(-1)?.[0]?.timeout).toBeGreaterThan(60_000);
});
