import { MatchStatus } from "schemas";
import { TeamModel } from "./model";
import { AnyBgioGame } from "game";
import { RELAY_GAME_NAME, strategyGameName } from "schemas";
import type { CompetitionConfig, Problem, ProblemSource } from "schemas";
import { Server } from "boardgame.io";
import { allowedToStart, allowedToViewStrategy, createGame, getNewGame } from "./team_manage";
import type { TeamMatches } from "./match_status";

const running: MatchStatus = {
  state: "IN PROGRESS",
  matchID: "match-1",
  startAt: new Date("2026-03-21T10:00:00Z"),
  endAt: new Date("2099-01-01T00:00:00Z"),
};

const finished: MatchStatus = {
  state: "FINISHED",
  matchID: "match-1",
  startAt: new Date("2026-03-21T10:00:00Z"),
  endAt: new Date("2026-03-21T11:00:00Z"),
  score: 7,
};

/** Only the fields the rules below look at; the rest of the row is irrelevant. */
const team = (fields: Partial<TeamModel>): TeamModel =>
  ({
    pageState: "HOME",
    relayMatchID: null,
    strategyMatchID: null,
    startOpensAt: null,
    startClosesAt: null,
    ...fields,
  }) as TeamModel;

const matches = (fields: Partial<TeamMatches> = {}): TeamMatches => ({
  relayMatch: { state: "NOT STARTED" },
  strategyMatch: { state: "NOT STARTED" },
  ...fields,
});

/** The parts of the request context the code under test touches, over a `throw` that fails like Koa's. */
const appCtx = (fields: object = {}): Server.AppCtx =>
  ({
    throw: (status: number, message: string, props?: object) => {
      throw Object.assign(new Error(message), { status, ...props });
    },
    ...fields,
  }) as unknown as Server.AppCtx;

const bgioGame = (fields: object = {}): AnyBgioGame =>
  ({ name: "test", setup: () => ({}), moves: {}, ...fields });

// These rules are what stops a team from replaying a round for a better score,
// or from running the relay and the strategy clock at the same time.
describe("allowedToStart", () => {
  it("lets a team at the chooser start either round", () => {
    expect(allowedToStart(team({}), matches(), "RELAY")).toBe(true);
    expect(allowedToStart(team({}), matches(), "STRATEGY")).toBe(true);
  });

  it("refuses a team that has not accepted the disclaimer yet", () => {
    expect(allowedToStart(team({ pageState: "DISCLAIMER" }), matches(), "RELAY")).toBe(false);
    expect(allowedToStart(team({ pageState: "DISCLAIMER" }), matches(), "STRATEGY")).toBe(false);
  });

  it("refuses to restart the round the team is already on", () => {
    expect(allowedToStart(team({ pageState: "RELAY" }), matches({ relayMatch: running }), "RELAY")).toBe(false);
  });

  it("refuses to start the other round while one is running", () => {
    expect(allowedToStart(team({}), matches({ relayMatch: running }), "STRATEGY")).toBe(false);
    expect(allowedToStart(team({}), matches({ strategyMatch: running }), "RELAY")).toBe(false);
  });

  it("refuses a round the team has already finished", () => {
    expect(allowedToStart(team({}), matches({ relayMatch: finished }), "RELAY")).toBe(false);
    expect(allowedToStart(team({}), matches({ strategyMatch: finished }), "STRATEGY")).toBe(false);
  });

  it("still lets a team start the round it has not played", () => {
    expect(allowedToStart(team({}), matches({ relayMatch: finished }), "STRATEGY")).toBe(true);
  });
});

describe("allowedToViewStrategy", () => {
  it("lets a team at the chooser go back to its finished strategy match", () => {
    expect(allowedToViewStrategy(team({}), matches({ strategyMatch: finished }))).toBe(true);
    expect(allowedToViewStrategy(team({}), matches({ strategyMatch: finished, relayMatch: finished }))).toBe(true);
  });

  it("refuses a strategy match that has not ended", () => {
    expect(allowedToViewStrategy(team({}), matches())).toBe(false);
    expect(allowedToViewStrategy(team({ pageState: "STRATEGY" }), matches({ strategyMatch: running }))).toBe(false);
  });

  it("refuses while the relay runs", () => {
    expect(allowedToViewStrategy(team({}), matches({ strategyMatch: finished, relayMatch: running }))).toBe(false);
  });

  it("refuses from anywhere but the chooser", () => {
    expect(allowedToViewStrategy(team({ pageState: "RELAY" }), matches({ strategyMatch: finished, relayMatch: finished }))).toBe(false);
    expect(allowedToViewStrategy(team({ pageState: "DISCLAIMER" }), matches({ strategyMatch: finished }))).toBe(false);
  });
});

describe("getNewGame", () => {
  const problem: Problem = { id: "pppppppppp--first", answer: 7, content: { hu: { problemText: "Mennyi?" } } };
  const problems: ProblemSource = {
    getProblems: (ids) => Promise.resolve(new Map(ids.filter(id => id === problem.id).map(id => [id, problem]))),
  };
  const relayOnly: CompetitionConfig = {
    id: "aaaaaaaaaa--relay-only",
    languages: ["hu"],
    relay: { durationMinutes: 45, problems: [{ problemId: problem.id, points: 3 }] },
    metadata: { kind: "other", label: { hu: "Csak váltó" } },
  };
  const games = [bgioGame({ name: RELAY_GAME_NAME }), bgioGame({ name: strategyGameName("other") })];

  it("finds the relay game, and sets the match up with the competition's relay", async () => {
    const { game, setupData } = await getNewGame(
      appCtx({ db: {} }), games, "RELAY", team({ competitionId: relayOnly.id }), relayOnly, problems);

    expect(game.name).toBe(RELAY_GAME_NAME);
    expect(setupData).toStrictEqual({
      durationMinutes: 45,
      judge: [{ problemText: { hu: "Mennyi?" }, answer: 7, points: 3, url: { hu: "" } }],
    });
  });

  it("refuses with 403 a match the team's competition does not have", async () => {
    await expect(getNewGame(appCtx({ db: {} }), games, "STRATEGY", team({ competitionId: relayOnly.id }), relayOnly, problems))
      .rejects.toMatchObject({ status: 403, code: "NO_SUCH_MATCH" });
  });

  describe("in a competition with a start window", () => {
    const windowed: CompetitionConfig = {
      ...relayOnly,
      startWindow: { opensAt: "2026-10-20T15:00:00+02:00", closesAt: "2026-10-20T21:30:00+02:00" },
    };
    const start = (now: string, own: Partial<TeamModel> = {}) => getNewGame(
      appCtx({ db: {} }), games, "RELAY", team({ competitionId: windowed.id, ...own }),
      windowed, problems, new Date(now));

    it("lets a team start while the window is open", async () => {
      await expect(start("2026-10-20T13:00:00Z")).resolves.toBeDefined();
    });

    it("refuses with 403 a start before the window opens", async () => {
      await expect(start("2026-10-20T12:59:00Z"))
        .rejects.toMatchObject({ status: 403, code: "COMPETITION_NOT_STARTED" });
    });

    it("refuses with 403 a start after the window closes", async () => {
      await expect(start("2026-10-20T19:30:00Z"))
        .rejects.toMatchObject({ status: 403, code: "COMPETITION_OVER" });
    });

    // A team writing the round the day after.
    it("holds a team with a window of its own to that one instead", async () => {
      const late = { startOpensAt: "2026-10-21T15:00:00+02:00", startClosesAt: "2026-10-21T21:30:00+02:00" };
      await expect(start("2026-10-20T13:00:00Z", late))
        .rejects.toMatchObject({ status: 403, code: "COMPETITION_NOT_STARTED" });
      await expect(start("2026-10-21T13:00:00Z", late)).resolves.toBeDefined();
    });

    it("leaves a team's own window open-ended without a closesAt", async () => {
      await expect(start("2099-01-01T00:00:00Z", { startOpensAt: "2001-01-01T00:00:00Z" })).resolves.toBeDefined();
    });
  });
});

// boardgame.io's lobby listing serves listed matches, metadata and all, and
// that metadata names the playing team by its GUID — which is what the session
// cookie carries. The listing is closed (server/router.ts); this is the second
// line of defence.
describe("createGame", () => {
  it("creates the match unlisted", async () => {
    const created: Server.MatchData[] = [];
    const ctx = appCtx({
      db: { createMatch: (_id: string, match: { metadata: Server.MatchData }) => created.push(match.metadata) },
    });

    await createGame(bgioGame(), ctx, undefined);

    expect(created).toHaveLength(1);
    expect(created[0].unlisted).toBe(true);
  });
});
