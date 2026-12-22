// @vitest-environment jsdom
import { relayPointsStorageKey } from "../client/utils/storage-keys";
import { LocalRelayRepository } from "./local-relay-repository";

vi.mock("i18next", () => ({ default: { t: (key: string) => key } }));

const SET = "set-1";

function repository() {
  const sets = {
    durationMinutes: (id: string) => id === SET ? 25 : undefined,
    onStarted: vi.fn(),
    onFinished: vi.fn(),
  };
  return { repo: new LocalRelayRepository(sets), sets };
}

async function started() {
  const made = repository();
  await made.repo.joinWithCode(SET);
  await made.repo.startRelay();
  return made;
}

beforeEach(() => {
  localStorage.clear();
});

test("logs in to a set the host serves, and refuses any other id", async () => {
  const { repo } = repository();

  // Thrown, not a rejection: UserModel.login awaits it, so either reaches the form.
  expect(() => repo.joinWithCode("no-such-set")).toThrow("login.error.wrongid");
  await repo.joinWithCode(SET);

  expect(await repo.getTeamState()).toMatchObject({ teamName: SET, pageState: "HOME", relayMatch: { state: "NOT STARTED" } });
});

test("starts a relay as long as the set's, and tells the host", async () => {
  const { repo, sets } = await started();

  const team = await repo.getTeamState();
  expect(team?.relayMatch.state).toStrictEqual("IN PROGRESS");
  if (team?.relayMatch.state !== "IN PROGRESS") return;
  expect(team.relayMatch.endAt.getTime() - team.relayMatch.startAt.getTime()).toBeCloseTo(25 * 60 * 1000, -3);
  expect(sets.onStarted).toHaveBeenCalledExactlyOnceWith(SET);
});

describe("handleGameReport", () => {
  test("persists the score an end report carries, and tells the host of the finish", async () => {
    const { repo, sets } = await started();

    repo.handleGameReport({ component: "relay", phase: "end", G: { points: 17 } });

    expect(localStorage.getItem(relayPointsStorageKey())).toStrictEqual("17");
    expect(sets.onFinished).toHaveBeenCalledExactlyOnceWith(SET, 17);
  });

  // A round can report its end more than once (see
  // ClientRepository.keepRelayEnd); the later score is the one kept.
  test("tells the host once of a round that reports its end twice, and keeps the later score", async () => {
    const { repo, sets } = await started();

    repo.handleGameReport({ component: "relay", phase: "end", G: { points: 17 } });
    repo.keepRelayEnd({ component: "relay", phase: "end", G: { points: 20 } } as Parameters<typeof repo.keepRelayEnd>[0]);

    expect(sets.onFinished).toHaveBeenCalledOnce();
    expect(localStorage.getItem(relayPointsStorageKey())).toStrictEqual("20");
  });

  test("stores nothing for a step report", async () => {
    const { repo, sets } = await started();

    repo.handleGameReport({ component: "relay", phase: "step", G: { points: 3 } });

    expect(localStorage.getItem(relayPointsStorageKey())).toBeNull();
    expect(sets.onFinished).not.toHaveBeenCalled();
  });

  // The finish is counted only for a round's first end report, read off
  // whether a score is stored, so a round starts with none.
  test("counts the finish of a round started over an earlier round's score", async () => {
    localStorage.setItem(relayPointsStorageKey(), "12");
    const { repo, sets } = await started();

    repo.handleGameReport({ component: "relay", phase: "end", G: { points: 5 } });

    expect(sets.onFinished).toHaveBeenCalledExactlyOnceWith(SET, 5);
  });
});

test("ends the relay with the stored score on the way home", async () => {
  const { repo } = await started();
  repo.handleGameReport({ component: "relay", phase: "end", G: { points: 8 } });

  await repo.toHome();

  expect(await repo.getTeamState()).toMatchObject({ pageState: "HOME", relayMatch: { state: "FINISHED", score: 8 } });
});
