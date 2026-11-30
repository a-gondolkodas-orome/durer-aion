import type { Ctx, StorageAPI } from "boardgame.io";
import { adminTeamViews, deriveMatchStatus, teamMatches } from "./match_status";
import type { TeamModel } from "./model";

const START = "2026-03-21T10:00:00.000Z";
const END = "2026-03-21T11:00:00.000Z";
const at = (offsetMs: number) => new Date(new Date(END).getTime() + offsetMs);

const relayG = {
  start: START,
  end: END,
  points: 3,
  maxPointsList: [3, 4],
  previousPoints: [3],
  previousAnswers: [[{ answer: 1, date: "2026-03-21T10:02:00.000Z" }], []],
};

/** A strategy match in the middle of a live game nobody has won yet. */
const strategyG = (fields: object = {}) => ({
  start: START,
  end: END,
  points: 0,
  difficulty: "live",
  winner: null,
  numberOfTries: 3,
  liveResults: ["lost", "won"],
  ...fields,
});

const ctx = (fields: Partial<Ctx> = {}) => ({ phase: "play", ...fields }) as Ctx;

describe("deriveMatchStatus", () => {
  it("is running before its end", () => {
    expect(deriveMatchStatus("RELAY", "m1", { G: relayG, ctx: ctx() }, at(-1000))).toStrictEqual({
      state: "IN PROGRESS", matchID: "m1", startAt: new Date(START), endAt: new Date(END),
    });
  });

  // #639: the team closed the tab at the buzzer, so no move ever ended the game.
  it("is finished, with the game's points, once its time is up and nobody ended it", () => {
    expect(deriveMatchStatus("RELAY", "m1", { G: relayG, ctx: ctx() }, at(1000))).toStrictEqual({
      state: "FINISHED",
      matchID: "m1",
      startAt: new Date(START),
      endAt: new Date(END),
      score: 3,
      relayResults: [{ maxPoints: 3, points: 3, trySeconds: [120] }, { maxPoints: 4, points: 0, trySeconds: [] }],
    });
  });

  it("is finished as soon as the game ends, however much time is left", () => {
    expect(deriveMatchStatus("RELAY", "m1", { G: relayG, ctx: ctx({ gameover: true }) }, at(-60 * 1000)).state)
      .toBe("FINISHED");
  });

  // What an organiser's extension does: the end moves, and nothing else.
  it("is running again once its end is moved past now", () => {
    const extended = { ...relayG, end: at(5 * 60 * 1000).toISOString() };

    expect(deriveMatchStatus("RELAY", "m1", { G: extended, ctx: ctx() }, at(1000)).state)
      .toBe("IN PROGRESS");
  });

  // #746: the end shown is when the match ended, not when it was due to.
  it("ends a match finished early when it finished", () => {
    const finishedAt = at(-20 * 60 * 1000);
    const won = strategyG({ finishedAt: finishedAt.toISOString() });

    expect(deriveMatchStatus("STRATEGY", "m1", { G: won, ctx: ctx({ gameover: true }) }, at(-10 * 60 * 1000)))
      .toMatchObject({ state: "FINISHED", endAt: finishedAt });
  });

  it("ends a match that ran out of time, or predates finishedAt, at its scheduled end", () => {
    expect(deriveMatchStatus("STRATEGY", "m1", { G: strategyG(), ctx: ctx({ gameover: true }) }, at(30 * 1000)))
      .toMatchObject({ state: "FINISHED", endAt: new Date(END) });
  });

  it("carries a strategy match's results as the game recorded them", () => {
    const betweenGames = strategyG({ numberOfTries: 2 });
    expect(deriveMatchStatus("STRATEGY", "m1", { G: betweenGames, ctx: ctx({ phase: "startNewGame" }) }, at(1000)))
      .toMatchObject({ state: "FINISHED", score: 0, strategyResults: ["lost", "won"] });
  });

  // #741: the game records it only for a move past the grace, which a team
  // whose board shows the time up, or that closed the tab, does not make.
  it.each(["play", "chooseRole", "startNewGame"])(
    "counts a live game the time ran out in, in the %s phase, as unfinished",
    (phase) => {
      expect(deriveMatchStatus("STRATEGY", "m1", { G: strategyG(), ctx: ctx({ phase }) }, at(1000)))
        .toMatchObject({ state: "FINISHED", strategyResults: ["lost", "won", "unfinished"] });
    },
  );

  it("adds nothing to a match a move ended, which recorded its games itself", () => {
    const pastGrace = strategyG({ liveResults: ["lost", "won", "unfinished"] });
    expect(deriveMatchStatus("STRATEGY", "m1", { G: pastGrace, ctx: ctx({ gameover: true }) }, at(30 * 1000)))
      .toMatchObject({ strategyResults: ["lost", "won", "unfinished"] });
  });

  it("gives no results for a match played before the game recorded them", () => {
    const before611 = strategyG({ liveResults: undefined });
    expect(deriveMatchStatus("STRATEGY", "m1", { G: before611, ctx: ctx() }, at(1000)))
      .toMatchObject({ state: "FINISHED", strategyResults: undefined });
  });

  it("does not count a practice game the time ran out in", () => {
    const practice = strategyG({ difficulty: "test", numberOfTries: 2 });
    expect(deriveMatchStatus("STRATEGY", "m1", { G: practice, ctx: ctx() }, at(1000)))
      .toMatchObject({ strategyResults: ["lost", "won"] });
  });
});

describe("teamMatches", () => {
  const storage = (states: Record<string, unknown>) =>
    ({ fetch: (id: string) => ({ state: states[id] }) }) as unknown as StorageAPI.Sync;

  it("is NOT STARTED for a team with no match of that kind", async () => {
    expect(await teamMatches(storage({}), { relayMatchID: null, strategyMatchID: null }, at(0))).toStrictEqual({
      relayMatch: { state: "NOT STARTED" }, strategyMatch: { state: "NOT STARTED" },
    });
  });

  it("refuses a match storage does not have, rather than inventing its state", async () => {
    await expect(teamMatches(storage({}), { relayMatchID: "gone", strategyMatchID: null }, at(0))).rejects.toThrow("gone");
  });

  it("reads the match out of storage", async () => {
    expect((await teamMatches(storage({ m1: { G: relayG, ctx: ctx() } }), { relayMatchID: "m1", strategyMatchID: null }, at(-1000))).relayMatch)
      .toMatchObject({ state: "IN PROGRESS", matchID: "m1" });
  });
});

describe("adminTeamViews", () => {
  const storage = (states: Record<string, unknown>) =>
    ({ fetch: (id: string) => ({ state: states[id] }) }) as unknown as StorageAPI.Sync;
  const row = (teamId: string, relayMatchID: string | null) =>
    ({ teamId, relayMatchID, strategyMatchID: null, toJSON: () => ({ teamId }) }) as unknown as TeamModel;

  // #706: one row naming a match storage does not have used to fail the whole list.
  it("leaves out a row naming a match storage does not have, and logs it", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const views = await adminTeamViews(storage({ m1: { G: relayG, ctx: ctx() } }), [row("broken", "gone"), row("healthy", "m1")]);

    expect(views).toHaveLength(1);
    expect(views[0].relayMatch).toMatchObject({ matchID: "m1" });
    expect(error).toHaveBeenCalledWith("Team broken left out of the admin list: match gone is not in storage.");
    error.mockRestore();
  });
});
