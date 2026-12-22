// @vitest-environment jsdom
import type { LogEntry } from "boardgame.io";

const { queueUpload } = vi.hoisted(() => ({ queueUpload: vi.fn() }));
vi.mock("./upload-queue", () => ({ queueUpload }));
vi.mock("./stored-team-state", () => ({
  readStoredTeamState: () => ({ teamId: "team-1", credentials: "token" }),
}));

import { sendGameData } from "./sendData";

const STORAGE_KEY = "bgio_stones_e";

const entry = {
  action: { type: "MAKE_MOVE", payload: { type: "takeStone", args: [true], playerID: "0" } },
  _stateID: 4,
  turn: 5,
  phase: "play",
} as unknown as LogEntry;

const queued = () => queueUpload.mock.calls.map(([upload]) => upload as { name: string, content: string, replaces?: string });

describe("sendGameData", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubEnv("VITE_BACKUP_LOGIN_URL", "https://login.example");
    queueUpload.mockClear();
    localStorage.clear();
    localStorage.setItem(STORAGE_KEY + "_log", JSON.stringify([["default", [entry]]]));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  // Issue #322: the wrapper handed its move context's `log` straight to the
  // payload, and that is boardgame.io's log *plugin* — an object of functions,
  // which `JSON.stringify` writes as `{}`. Every step of every dry run reported
  // an empty log, where the live round's admin dump serves real entries.
  test("reports the match log boardgame.io persisted, not an empty object", () => {
    sendGameData({ component: "strategy", phase: "step", G: { points: 3 }, ctx: undefined }, STORAGE_KEY);
    vi.runAllTimers();

    const [file] = queued();
    expect(JSON.parse(file.content)).toStrictEqual({ G: { points: 3 }, log: [entry] });
  });

  // The entries for the step being reported are written by the local master
  // after the reducer returns, so a file sent from inside it would be a step
  // behind — and its `G` is a revoked immer draft by the time the log is there.
  test("waits for the step's own entries before uploading", () => {
    sendGameData({ component: "strategy", phase: "step", G: { points: 3 } }, STORAGE_KEY);
    expect(queueUpload).not.toHaveBeenCalled();

    localStorage.setItem(STORAGE_KEY + "_log", JSON.stringify([["default", [entry, entry]]]));
    vi.runAllTimers();

    expect(JSON.parse(queued()[0].content).log).toStrictEqual([entry, entry]);
  });

  // A file that claims `"log": {}` reads as a match nobody moved in. Saying
  // nothing is the honest answer when there is no log to read.
  test("claims no log when the caller names no match storage", () => {
    sendGameData({ component: "strategy", phase: "step", G: { points: 3 } });
    vi.runAllTimers();

    expect(JSON.parse(queued()[0].content)).not.toHaveProperty("log");
  });

  test("names the step file after the game, and lets it replace one still waiting", () => {
    sendGameData({ component: "strategy", phase: "step", G: { points: 3 } }, STORAGE_KEY);
    vi.runAllTimers();

    expect(queueUpload.mock.lastCall?.[0]).toMatchObject({ teamId: "team-1", token: "token", replaces: "stratstep" });
    expect(queued()[0].name).toMatch(/^\d{6}_stratstep_\d{8}T\d{6}\d*$/);
  });

  // The relay files are unchanged by all this: its answers go up as they are
  // judged, with no log of their own.
  test("uploads a relay step as it is reported", () => {
    sendGameData({ component: "relay", phase: "step", answer: 42, G: { currentProblem: 2 } }, STORAGE_KEY);

    expect(JSON.parse(queued()[0].content)).toStrictEqual({ G: { currentProblem: 2 } });
  });

  test("names a file with only the characters the upload function takes", () => {
    sendGameData({ component: "relay", phase: "step", answer: 1e21, G: { currentProblem: 2 } });

    expect(queued()[0].name).toMatch(/^\d{6}_relay_2_1e-21_/);
  });

  test("queues nothing on a page that is not the backup's", () => {
    vi.stubEnv("VITE_BACKUP_LOGIN_URL", "");
    sendGameData({ component: "relay", phase: "start" });

    expect(queueUpload).not.toHaveBeenCalled();
  });
});
