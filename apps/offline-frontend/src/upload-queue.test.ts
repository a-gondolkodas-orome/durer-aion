// @vitest-environment jsdom
import { clearStoredSession } from "common-frontend/core";
import type { UploadOutcome } from "./backup-endpoint";

const { backupLogin, backupUpload, readStoredTeamState } = vi.hoisted(() => ({
  backupLogin: vi.fn(),
  backupUpload: vi.fn<(file: { token: string, name: string }) => Promise<UploadOutcome>>(),
  readStoredTeamState: vi.fn<() => object | null>(),
}));
vi.mock("./backup-endpoint", () => ({ backupLogin, backupUpload }));
vi.mock("./stored-team-state", () => ({ readStoredTeamState }));

const file = (name: string, more: object = {}) => ({ teamId: "team-1", token: "old", name, content: "{}", ...more });
const sent = () => backupUpload.mock.calls.map(([{ name }]) => name);

// A page load: the module's own state is new, localStorage is not.
const loadPage = async () => {
  vi.resetModules();
  return await import("./upload-queue");
};

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  backupLogin.mockReset();
  backupUpload.mockReset().mockResolvedValue("sent");
  readStoredTeamState.mockReset().mockReturnValue(null);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

test("uploads in order, trying again after a failure", async () => {
  const { queueUpload } = await loadPage();
  backupUpload.mockResolvedValueOnce("retry");

  queueUpload(file("a"));
  queueUpload(file("b"));
  await vi.runAllTimersAsync();

  expect(sent()).toEqual(["a", "a", "b"]);
  expect(localStorage).toHaveLength(0);
});

test("what is not uploaded outlives a logout and a reload", async () => {
  const first = await loadPage();
  backupUpload.mockResolvedValue("retry");
  first.queueUpload(file("a"));
  await vi.advanceTimersByTimeAsync(0);
  vi.clearAllTimers();
  clearStoredSession();

  backupUpload.mockReset().mockResolvedValue("sent");
  (await loadPage()).startUploads();
  await vi.runAllTimersAsync();

  expect(sent()).toEqual(["a"]);
});

test("a waiting file is replaced by a later one of its kind and login only", async () => {
  const { queueUpload } = await loadPage();
  backupUpload.mockResolvedValueOnce("retry");
  queueUpload(file("other"));
  await vi.advanceTimersByTimeAsync(0);
  backupUpload.mockClear();

  queueUpload(file("step 1", { replaces: "stratstep" }));
  queueUpload(file("another login's", { replaces: "stratstep", token: "new" }));
  queueUpload(file("step 2", { replaces: "stratstep" }));
  await vi.runAllTimersAsync();

  expect(sent()).toEqual(["other", "another login's", "step 2"]);
});

test("an expired token is renewed with the team's code", async () => {
  const { queueUpload } = await loadPage();
  readStoredTeamState.mockReturnValue({ teamId: "team-1", joinCode: "123-4567-890" });
  backupLogin.mockResolvedValue({ token: "new" });
  backupUpload.mockResolvedValueOnce("bad-token");

  queueUpload(file("a"));
  await vi.runAllTimersAsync();

  expect(backupLogin).toHaveBeenCalledExactlyOnceWith("123-4567-890");
  expect(backupUpload.mock.lastCall?.[0]).toMatchObject({ name: "a", token: "new" });
});

test("a renewed file is not replaced by the later login's", async () => {
  const { queueUpload } = await loadPage();
  readStoredTeamState.mockReturnValue({ teamId: "team-1", joinCode: "123-4567-890" });
  backupLogin.mockResolvedValue({ token: "new" });
  backupUpload.mockResolvedValueOnce("bad-token");

  queueUpload(file("first match", { replaces: "stratstep" }));
  await vi.advanceTimersByTimeAsync(0);
  queueUpload(file("second match", { replaces: "stratstep", token: "new" }));
  await vi.runAllTimersAsync();

  expect(sent()).toEqual(["first match", "first match", "second match"]);
});

test("a logged-out team's expired files let others past and go up at its next login", async () => {
  const { queueUpload } = await loadPage();
  backupUpload.mockImplementation(({ token }) => Promise.resolve(token === "old" ? "bad-token" : "sent"));

  queueUpload(file("a"));
  queueUpload(file("b"));
  queueUpload(file("another team's", { teamId: "team-2", token: "theirs" }));
  await vi.runAllTimersAsync();
  expect(sent()).toEqual(["a", "another team's"]);

  // Kept over a reload too.
  backupUpload.mockClear();
  const reloaded = await loadPage();
  reloaded.startUploads();
  await vi.runAllTimersAsync();
  expect(sent()).toEqual(["a"]);

  backupUpload.mockClear();
  reloaded.queueUpload(file("login", { token: "new" }));
  await vi.runAllTimersAsync();
  expect(sent()).toEqual(["a", "b", "login"]);
  expect(localStorage).toHaveLength(0);
});

test("a file the function refuses is given up, and does not hold up the next", async () => {
  const warn = vi.spyOn(console, "warn").mockReturnValue(undefined);
  const { queueUpload } = await loadPage();
  backupUpload.mockResolvedValueOnce("refused");

  queueUpload(file("too large"));
  queueUpload(file("good"));
  await vi.runAllTimersAsync();

  expect(sent()).toEqual(["too large", "good"]);
  expect(warn).toHaveBeenCalledTimes(1);
});

// It runs inside game reducers: a full localStorage must not break the match.
test("uploads from memory when localStorage is full", async () => {
  const { queueUpload } = await loadPage();
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("full", "QuotaExceededError"); });

  queueUpload(file("a"));
  queueUpload(file("b"));
  await vi.runAllTimersAsync();

  expect(sent()).toEqual(["a", "b"]);
});

test("says it is stuck after three failures in a row, until one gets through", async () => {
  const { queueUpload, subscribeUploads, uploadsStuck } = await loadPage();
  const listener = vi.fn();
  subscribeUploads(listener);
  backupUpload.mockResolvedValue("retry");

  queueUpload(file("a"));
  await vi.advanceTimersByTimeAsync(0);
  expect(uploadsStuck()).toBe(false);
  await vi.advanceTimersByTimeAsync(4_000);
  expect(uploadsStuck()).toBe(true);

  backupUpload.mockResolvedValue("sent");
  await vi.runAllTimersAsync();
  expect(uploadsStuck()).toBe(false);
  expect(listener).toHaveBeenCalled();
});
