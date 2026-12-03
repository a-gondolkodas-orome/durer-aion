import type { MockInstance } from "vitest";
import { BOT_FAILURE_REASON_MAX_LENGTH, gameWrapper, isMakeMovePayloadReadOnly, LATE_MOVE_GRACE_MS } from "./gamewrapper";
import { Client } from "boardgame.io/client";
import {
  createGameWithWinAndLose,
  createGameWithMove,
} from "./game_for_testing";
import { GUESSER_PLAYER, JUDGE_PLAYER, strategyPoints, type GameType } from "./types";

describe("gameWrapper", () => {
  const setup = vi.fn();

  const move = vi.fn();
  const wrappedGame = gameWrapper(
    createGameWithMove(setup, move)
  );

  beforeEach(() => {
    vi.resetAllMocks();

    setup.mockReturnValue({ data: "setup" });
  });

  test("whether client calls into wrapped setup", () => {
    Client({ game: wrappedGame, numPlayers: 2 });
    expect(setup).toHaveBeenCalled();
  });

  test("whether default state is consistent", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();

    expect(client.getState()?.ctx.phase).toStrictEqual("startNewGame");
    expect(client.getState()?.G.data).toStrictEqual("setup");
  });

  test("chooseNewGameType", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();

    client.moves.chooseNewGameType("live");
    client.moves.setStartingPosition({ data: "startingPosition" });

    expect(client.getState()?.ctx.phase).toStrictEqual("chooseRole");
    expect(client.getState()?.G.data).toStrictEqual("startingPosition");
  });

  test.each([
    ["a mixin key", { data: "startingPosition", points: 12 }],
    ["an array", ["startingPosition"]],
    ["no object", "startingPosition"],
    ["null", null],
  ])("the bot's starting position may not be %s", (_, position) => {
    // boardgame.io reports every move it rejects on the console.
    const rejected = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("live");

    client.moves.setStartingPosition(position);

    expect(rejected).toHaveBeenCalledOnce();
    expect(client.getState()?.ctx.phase).toStrictEqual("startNewGame");
    expect(client.getState()?.ctx.currentPlayer).toStrictEqual(JUDGE_PLAYER);
    expect(client.getState()?.G.data).toStrictEqual("setup");
    expect(client.getState()?.G.points).toStrictEqual(0);
    rejected.mockRestore();
  });

  test("only the bot may set the starting position", () => {
    const rejected = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();

    client.moves.setStartingPosition({ data: "startingPosition" });

    expect(rejected).toHaveBeenCalledOnce();
    expect(client.getState()?.G.data).toStrictEqual("setup");
    rejected.mockRestore();
  });

  test("chooseRole", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("live");
    client.moves.setStartingPosition({ data: "startingPosition" });

    client.moves.chooseRole("0");
    expect(client.getState()?.ctx.phase).toStrictEqual("play");
  });

  test("a practice game's opening can be swapped for another before a role is chosen", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("test");
    client.moves.setStartingPosition({ data: "startingPosition" });

    client.moves.newStartingPosition();
    // Straight to the bot: the team chose the game's mode already.
    expect(client.getState()?.ctx.phase).toStrictEqual("startNewGame");
    expect(client.getState()?.ctx.currentPlayer).toStrictEqual(JUDGE_PLAYER);
    client.moves.setStartingPosition({ data: "another" });

    expect(client.getState()?.ctx.phase).toStrictEqual("chooseRole");
    expect(client.getState()?.ctx.currentPlayer).toStrictEqual(GUESSER_PLAYER);
    expect(client.getState()?.G.data).toStrictEqual("another");
    expect(client.getState()?.G.difficulty).toStrictEqual("test");
    expect(client.getState()?.G.numberOfTries).toStrictEqual(0);
  });

  test("move", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("live");
    client.moves.setStartingPosition({ data: "startingPosition" });
    client.moves.chooseRole("0");

    move.mockImplementation(({ G }, newData) => {
      return {
        ...G,
        data: newData,
      };
    });
    client.moves.move("move");

    expect(move).toHaveBeenCalled();
    expect(client.getState()?.G.data).toStrictEqual("move");
  });
});

describe("gameWrapper high-level logic", () => {
  const setup = () => ({ data: "asd" });
  const wrappedGame = gameWrapper(createGameWithWinAndLose(setup));

  beforeEach(() => {
    vi.resetAllMocks();
  });

  test("win once", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("live");
    client.moves.setStartingPosition({ data: "startingPosition" });
    client.moves.chooseRole("0");

    client.moves.win();

    expect(client.getState()?.ctx.phase).toStrictEqual("startNewGame");
    expect(client.getState()?.G.numberOfTries).toStrictEqual(1);
    expect(client.getState()?.G.numberOfLoss).toStrictEqual(0);
    expect(client.getState()?.G.winningStreak).toStrictEqual(1);
    expect(client.getState()?.G.points).toStrictEqual(0);
  });

  test("lose once", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("live");
    client.moves.setStartingPosition({ data: "startingPosition" });
    client.moves.chooseRole("0");

    client.moves.lose();

    expect(client.getState()?.ctx.phase).toStrictEqual("startNewGame");
    expect(client.getState()?.G.numberOfTries).toStrictEqual(1);
    expect(client.getState()?.G.numberOfLoss).toStrictEqual(1);
    expect(client.getState()?.G.winningStreak).toStrictEqual(0);
    expect(client.getState()?.G.points).toStrictEqual(0);
  });

  test("win twice", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("live");
    client.moves.setStartingPosition({ data: "startingPosition" });
    client.moves.chooseRole("0");

    client.moves.win();

    client.moves.chooseNewGameType("live");
    client.moves.setStartingPosition({ data: "startingPosition" });
    client.moves.chooseRole("0");

    client.moves.win();

    expect(client.getState()?.ctx.phase).toStrictEqual(null);
    expect(client.getState()?.G.numberOfTries).toStrictEqual(2);
    expect(client.getState()?.G.numberOfLoss).toStrictEqual(0);
    expect(client.getState()?.G.winningStreak).toStrictEqual(2);
    expect(client.getState()?.G.points).toStrictEqual(12);
  });

  // The offline app persists the score from these reports (issue #168), so a
  // play-phase exit that stops reporting silently zeroes practice scores.
  // G is an immer draft revoked after the reducer returns, so the report's
  // values are copied at call time — as the real consumers read them.
  test("reports the end of each round with the current points", () => {
    const reports: { phase: string; points: number }[] = [];
    const client = Client({
      game: gameWrapper(createGameWithWinAndLose(setup), (report) => {
        reports.push({ phase: report.phase, points: report.G.points });
      }),
      numPlayers: 2,
    });
    client.start();
    client.moves.chooseNewGameType("live");
    client.moves.setStartingPosition({ data: "startingPosition" });
    client.moves.chooseRole("0");

    client.moves.win();

    client.moves.chooseNewGameType("live");
    client.moves.setStartingPosition({ data: "startingPosition" });
    client.moves.chooseRole("0");

    client.moves.win();

    const endReports = reports.filter((report) => report.phase === "end");
    expect(endReports).toStrictEqual([
      { phase: "end", points: 0 },
      { phase: "end", points: 12 },
    ]);
  });

  const startGame = (client: ReturnType<typeof Client>, difficulty: "live" | "test") => {
    client.moves.chooseNewGameType(difficulty);
    client.moves.setStartingPosition({ data: "startingPosition" });
    client.moves.chooseRole("0");
  };

  test("records each live game's result in order, the match-ending win included", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    const play = (difficulty: "live" | "test", move: "win" | "lose") => {
      startGame(client, difficulty);
      client.moves[move]();
    };

    play("live", "lose");
    play("test", "win");
    play("live", "win");
    play("live", "lose");
    play("live", "win");
    play("live", "win");

    expect(client.getState()?.ctx.gameover).toBeDefined();
    expect(client.getState()?.G.liveResults).toStrictEqual(["lost", "won", "lost", "won", "won"]);
    expect(client.getState()?.G.points).toStrictEqual(6);
  });

  test("gives the live game the time ran out in no result", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    startGame(client, "live");
    client.moves.lose();
    startGame(client, "live");

    client.events.endGame?.();

    expect(client.getState()?.G.liveResults).toStrictEqual(["lost"]);
  });

  test("a live game the team gives up is lost, and the next one can start", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    startGame(client, "live");
    client.moves.win();
    startGame(client, "live");

    client.moves.giveUp();

    expect(client.getState()?.ctx.phase).toStrictEqual("startNewGame");
    expect(client.getState()?.ctx.currentPlayer).toStrictEqual(GUESSER_PLAYER);
    expect(client.getState()?.G.winner).toStrictEqual(JUDGE_PLAYER);
    expect(client.getState()?.G.winningStreak).toStrictEqual(0);
    expect(client.getState()?.G.numberOfLoss).toStrictEqual(1);
    expect(client.getState()?.G.liveResults).toStrictEqual(["won", "lost"]);
  });

  test("a practice game the team gives up ends without a loss", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    startGame(client, "live");
    client.moves.win();
    startGame(client, "test");

    client.moves.giveUp();

    expect(client.getState()?.ctx.phase).toStrictEqual("startNewGame");
    expect(client.getState()?.G.winner).toStrictEqual(JUDGE_PLAYER);
    expect(client.getState()?.G.winningStreak).toStrictEqual(1);
    expect(client.getState()?.G.numberOfLoss).toStrictEqual(0);
    expect(client.getState()?.G.liveResults).toStrictEqual(["won"]);
  });

  test("win in test", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("test");
    client.moves.setStartingPosition({ data: "startingPosition" });
    client.moves.chooseRole("0");

    client.moves.lose();

    expect(client.getState()?.ctx.phase).toStrictEqual("startNewGame");
    expect(client.getState()?.G.numberOfTries).toStrictEqual(0);
    expect(client.getState()?.G.numberOfLoss).toStrictEqual(0);
    expect(client.getState()?.G.winningStreak).toStrictEqual(0);
    expect(client.getState()?.G.points).toStrictEqual(0);
  });
});

describe("gameWrapper clock", () => {
  const wrappedGame = gameWrapper(createGameWithWinAndLose(() => ({ data: "asd" })));

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  // The client polls this move for the countdown it shows. It carries no time
  // of its own: the server recomputes what is left from the match's own end,
  // so a client cannot buy itself extra minutes by reporting a longer one.
  test("the time left is recomputed from the match's end on every poll", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-21T10:00:00Z"));
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();

    vi.setSystemTime(new Date("2026-03-21T10:05:00Z"));
    client.moves.getTime();

    expect(client.getState()?.G.millisecondsRemaining).toStrictEqual(25 * 60 * 1000);
    expect(client.getState()?.G.end).toStrictEqual("2026-03-21T10:30:00.000Z");
  });

  test("only the team may ask for the time", () => {
    // boardgame.io reports every move it rejects on the console, and this test
    // provokes one, so it takes the message rather than leaving it in the report.
    const rejected = vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-21T10:00:00Z"));
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("live"); // hands the turn to the judge

    vi.setSystemTime(new Date("2026-03-21T10:05:00Z"));
    client.moves.getTime();

    expect(client.getState()?.G.millisecondsRemaining).toStrictEqual(30 * 60 * 1000);
    expect(rejected).toHaveBeenCalledOnce();
  });

  // The server reacts to a team's move by letting the bot move. A clock poll is
  // not a move of the game, so the bot must not answer one.
  test("a clock poll is not something the bot should answer", () => {
    expect(isMakeMovePayloadReadOnly("getTime")).toBe(true);
    expect(isMakeMovePayloadReadOnly("chooseRole")).toBe(false);
  });
});

test("polling the clock does not spend a limited turn's move", () => {
  const oneMovePerTurn: GameType<{ data: string }> = {
    setup: () => ({ data: "setup" }),
    possibleMoves: () => [{ move: "step" }],
    moves: { step: ({ G }) => { G.data = "stepped"; } },
    turn: { minMoves: 1, maxMoves: 1 },
  };
  const client = Client({ game: gameWrapper(oneMovePerTurn), numPlayers: 2 });
  client.start();
  client.moves.chooseNewGameType("live");
  client.moves.setStartingPosition({ data: "startingPosition" });
  client.moves.chooseRole(GUESSER_PLAYER);

  client.moves.getTime();
  client.moves.getTime();

  expect(client.getState()?.ctx.numMoves).toStrictEqual(0);
  expect(client.getState()?.ctx.currentPlayer).toStrictEqual(GUESSER_PLAYER);
});

/// A game whose one move ends its own turn without ending the match, so the
/// play phase stays open and both sides get a turn.
function steppingGame(turnEnd = vi.fn()): GameType<{ data: string }> {
  return {
    setup: () => ({ data: "setup" }),
    possibleMoves: () => [{ move: "step" }],
    moves: { step: ({ G, events }) => { G.data = "stepped"; events.endTurn(); } },
    turn: { onEnd: ({ playerID }) => { turnEnd(playerID); } },
  };
}

/// A live match in the play phase with the team to move.
function playing(game: GameType<{ data: string }>) {
  const client = Client({ game: gameWrapper(game), numPlayers: 2 });
  client.start();
  client.moves.chooseNewGameType("live");
  client.moves.setStartingPosition({ data: "startingPosition" });
  client.moves.chooseRole(GUESSER_PLAYER);
  return client;
}

// Regression: the wrapper forwarded boardgame.io's `playerID` to a game's
// `turn.onEnd`, and bgio gives that hook none.
test("a game's turn.onEnd is told whose turn is ending", () => {
  const turnEnd = vi.fn();
  const client = playing(steppingGame(turnEnd));
  turnEnd.mockReset();

  client.moves.step();
  client.moves.step();

  expect(turnEnd.mock.calls.flat()).toStrictEqual([GUESSER_PLAYER, JUDGE_PLAYER]);
});

describe("gameWrapper deadline", () => {
  const START = new Date("2026-03-21T18:00:00.000Z");
  const END = new Date(START.getTime() + 30 * 60 * 1000);
  const at = (msPastTheEnd: number) => vi.setSystemTime(new Date(END.getTime() + msPastTheEnd));

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(START);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("a team's move within the allowance is taken", () => {
    const client = playing(steppingGame());

    at(LATE_MOVE_GRACE_MS - 1000);
    client.moves.step();

    expect(client.getState()?.ctx.gameover).toBeUndefined();
    expect(client.getState()?.G.data).toStrictEqual("stepped");
  });

  // A board whose clock was set back still offers the move: it is refused,
  // and closes the match.
  test("a team's move past the allowance is refused and ends the match", () => {
    const client = playing(steppingGame());

    at(LATE_MOVE_GRACE_MS + 1000);
    client.moves.step();

    expect(client.getState()?.G.data).not.toStrictEqual("stepped");
    expect(client.getState()?.ctx.gameover).toBe(true);
    expect(client.getState()?.G.liveResults).toStrictEqual([]);
    const steps = client.getState()?.log.filter(entry => entry.action.type === "MAKE_MOVE") ?? [];
    expect(steps[steps.length - 1]?.metadata).toStrictEqual({ time: new Date(END.getTime() + LATE_MOVE_GRACE_MS + 1000).toISOString(), refusedLate: true });
  });

  // Applied, the move would win the game and, as the second live win in a
  // row, score the match.
  test("a winning move past the allowance scores nothing", () => {
    const client = Client({ game: gameWrapper(createGameWithWinAndLose(() => ({ data: "" }))), numPlayers: 2 });
    client.start();
    vi.setSystemTime(new Date(START.getTime() + 5 * 60 * 1000));
    client.moves.chooseNewGameType("live");
    client.moves.setStartingPosition({ data: "startingPosition" });
    client.moves.chooseRole(GUESSER_PLAYER);
    client.moves.win();
    client.moves.chooseNewGameType("live");
    client.moves.setStartingPosition({ data: "startingPosition" });
    client.moves.chooseRole(GUESSER_PLAYER);

    at(LATE_MOVE_GRACE_MS + 1000);
    client.moves.win();

    expect(client.getState()?.ctx.gameover).toBe(true);
    expect(client.getState()?.G.winner).toBeNull();
    expect(client.getState()?.G.points).toStrictEqual(0);
    expect(client.getState()?.G.liveResults).toStrictEqual(["won"]);
  });

  // The game is one the time ran out in, which has no result.
  test("a team giving up past the allowance ends the match and loses nothing", () => {
    const client = playing(steppingGame());

    at(LATE_MOVE_GRACE_MS + 1000);
    client.moves.giveUp();

    expect(client.getState()?.ctx.gameover).toBe(true);
    expect(client.getState()?.G.winner).toBeNull();
    expect(client.getState()?.G.numberOfLoss).toStrictEqual(0);
    expect(client.getState()?.G.liveResults).toStrictEqual([]);
  });

  // The clock ended the match, not the team.
  test("a team abandoning past the allowance loses no game", () => {
    const client = playing(steppingGame());

    at(LATE_MOVE_GRACE_MS + 1000);
    client.moves.abandonMatch();

    expect(client.getState()?.ctx.gameover).toBe(true);
    expect(client.getState()?.G.abandoned).toBeUndefined();
    expect(client.getState()?.G.liveResults).toStrictEqual([]);
  });

  test("a team choosing a game past the allowance starts none, and the end is reported once", () => {
    const reports: string[] = [];
    const client = Client({ game: gameWrapper(steppingGame(), (report) => reports.push(report.phase)), numPlayers: 2 });
    client.start();

    at(LATE_MOVE_GRACE_MS + 1000);
    client.moves.chooseNewGameType("live");

    expect(client.getState()?.ctx.gameover).toBe(true);
    expect(client.getState()?.G.difficulty).toBeNull();
    expect(client.getState()?.G.numberOfTries).toStrictEqual(0);
    expect(reports.filter(phase => phase === "end")).toHaveLength(1);
    const moves = client.getState()?.log.filter(entry => entry.action.type === "MAKE_MOVE") ?? [];
    expect(moves[moves.length - 1]?.metadata).toStrictEqual({ time: new Date(END.getTime() + LATE_MOVE_GRACE_MS + 1000).toISOString(), refusedLate: true });
  });

  test("a team choosing its role past the allowance starts no game", () => {
    const client = Client({ game: gameWrapper(steppingGame()), numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("live");
    client.moves.setStartingPosition({ data: "startingPosition" });

    at(LATE_MOVE_GRACE_MS + 1000);
    client.moves.chooseRole(GUESSER_PLAYER);

    expect(client.getState()?.ctx.gameover).toBe(true);
    expect(client.getState()?.G.firstPlayer).toBeNull();
  });

  test("a team abandoning between games past the allowance reports the end once", () => {
    const reports: string[] = [];
    const client = Client({ game: gameWrapper(steppingGame(), (report) => reports.push(report.phase)), numPlayers: 2 });
    client.start();

    at(LATE_MOVE_GRACE_MS + 1000);
    client.moves.abandonMatch();

    expect(client.getState()?.ctx.gameover).toBe(true);
    expect(client.getState()?.G.abandoned).toBeUndefined();
    expect(reports.filter(phase => phase === "end")).toHaveLength(1);
  });

  // The team chose the game in time; the bot's opening for it is its answer.
  test("the bot's opening past the allowance is still played", () => {
    const client = Client({ game: gameWrapper(steppingGame()), numPlayers: 2 });
    client.start();
    at(LATE_MOVE_GRACE_MS - 1000);
    client.moves.chooseNewGameType("live");

    at(LATE_MOVE_GRACE_MS + 1000);
    client.moves.setStartingPosition({ data: "startingPosition" });

    expect(client.getState()?.ctx.gameover).toBeUndefined();
    expect(client.getState()?.ctx.phase).toStrictEqual("chooseRole");
    expect(client.getState()?.G.data).toStrictEqual("startingPosition");
  });

  test("a team's clock poll past the allowance ends the match", () => {
    const client = playing(steppingGame());

    at(LATE_MOVE_GRACE_MS + 1000);
    client.moves.getTime();

    expect(client.getState()?.ctx.gameover).toBe(true);
  });

  // A team that has left the page sends no move, so only the end of the bot's
  // turn can close the match.
  test("the bot answering past the allowance ends the match", () => {
    const client = playing(steppingGame());
    at(LATE_MOVE_GRACE_MS - 1000);
    client.moves.step();

    at(LATE_MOVE_GRACE_MS + 1000);
    client.moves.step();

    expect(client.getState()?.ctx.gameover).toBe(true);
  });

  // A match must not close while a move it has just taken is still on screen.
  test("a match won early records when it ended", () => {
    const client = Client({ game: gameWrapper(createGameWithWinAndLose(() => ({ data: "" }))), numPlayers: 2 });
    client.start();
    for (const minutes of [5, 10]) {
      vi.setSystemTime(new Date(START.getTime() + minutes * 60 * 1000));
      client.moves.chooseNewGameType("live");
      client.moves.setStartingPosition({ data: "startingPosition" });
      client.moves.chooseRole(GUESSER_PLAYER);
      client.moves.win();
    }

    expect(client.getState()?.ctx.gameover).toBeDefined();
    expect(client.getState()?.G.finishedAt).toStrictEqual(new Date(START.getTime() + 10 * 60 * 1000).toISOString());
  });

  test("a match closed past its end records no end of its own", () => {
    const client = playing(steppingGame());

    at(LATE_MOVE_GRACE_MS + 1000);
    client.moves.getTime();

    expect(client.getState()?.ctx.gameover).toBe(true);
    expect(client.getState()?.G.finishedAt).toBeUndefined();
  });

  test("the bot answering within the allowance leaves the match open", () => {
    const client = playing(steppingGame());
    at(1000);
    client.moves.step();

    at(2000);
    client.moves.step();

    expect(client.getState()?.ctx.gameover).toBeUndefined();
    expect(client.getState()?.ctx.currentPlayer).toStrictEqual(GUESSER_PLAYER);
  });
});

describe("gameWrapper move guards", () => {
  const wrappedGame = gameWrapper(createGameWithWinAndLose(() => ({ data: "setup" })));

  // Every test here provokes a move boardgame.io rejects, and it reports every
  // one of those on the console, so each takes the message it causes rather
  // than leaving it in the test report.
  let rejected: MockInstance<typeof console.error>;

  beforeEach(() => {
    rejected = vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("the team cannot send the opening position the bot picks", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();

    client.moves.setStartingPosition({ data: "startingPosition" });

    expect(client.getState()?.G.data).toStrictEqual("setup");
    expect(rejected).toHaveBeenCalledOnce();
  });

  test("the bot cannot choose the difficulty", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("live"); // hands the turn to the judge

    client.moves.chooseNewGameType("test");

    expect(client.getState()?.G.difficulty).toStrictEqual("live");
    expect(client.getState()?.G.numberOfTries).toStrictEqual(1);
    expect(rejected).toHaveBeenCalledOnce();
  });

  test("a live game's opening cannot be swapped for another", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("live");
    client.moves.setStartingPosition({ data: "startingPosition" });

    client.moves.newStartingPosition();

    expect(client.getState()?.ctx.phase).toStrictEqual("chooseRole");
    expect(client.getState()?.G.data).toStrictEqual("startingPosition");
    expect(rejected).toHaveBeenCalledOnce();
  });

  test("a practice game's opening cannot be swapped once a role is chosen", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("test");
    client.moves.setStartingPosition({ data: "startingPosition" });
    client.moves.chooseRole(GUESSER_PLAYER);

    client.moves.newStartingPosition();

    expect(client.getState()?.ctx.phase).toStrictEqual("play");
    expect(rejected).toHaveBeenCalledOnce();
  });

  test("the bot cannot give up", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("live");
    client.moves.setStartingPosition({ data: "startingPosition" });
    client.moves.chooseRole(JUDGE_PLAYER); // the bot moves first

    client.moves.giveUp();

    expect(client.getState()?.ctx.phase).toStrictEqual("play");
    expect(client.getState()?.G.winner).toBeNull();
    expect(rejected).toHaveBeenCalledOnce();
  });

  test("there is no game to give up before one is played", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("live");
    client.moves.setStartingPosition({ data: "startingPosition" });

    client.moves.giveUp();

    expect(client.getState()?.ctx.phase).toStrictEqual("chooseRole");
    expect(client.getState()?.G.numberOfLoss).toStrictEqual(0);
    expect(rejected).toHaveBeenCalledOnce();
  });

  test("the team cannot choose a difficulty that does not exist", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();

    client.moves.chooseNewGameType("expert");

    expect(client.getState()?.G.difficulty).toBeNull();
    expect(client.getState()?.ctx.currentPlayer).toStrictEqual(GUESSER_PLAYER);
    expect(rejected).toHaveBeenCalledOnce();
  });
});

describe("gameWrapper move log", () => {
  const wrappedGame = gameWrapper(createGameWithWinAndLose(() => ({ data: "asd" })));
  const timeOfMoves = new Date("2026-11-14T09:30:00.000Z");

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(timeOfMoves);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("every step of a match is logged with the time it was made", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("live");
    client.moves.setStartingPosition({ data: "startingPosition" });
    client.moves.chooseRole("0");
    client.moves.win();

    const moves = client.getState()?.log.filter(entry => entry.action.type === "MAKE_MOVE");
    expect(moves?.map(entry => [entry.action.payload.type, entry.metadata])).toStrictEqual([
      ["chooseNewGameType", { time: timeOfMoves.toISOString() }],
      ["setStartingPosition", { time: timeOfMoves.toISOString() }],
      ["chooseRole", { time: timeOfMoves.toISOString() }],
      ["win", { time: timeOfMoves.toISOString() }],
    ]);
  });

  test("a clock poll is logged without a time", () => {
    const client = Client({ game: wrappedGame, numPlayers: 2 });
    client.start();
    client.moves.getTime();

    const [poll] = client.getState()?.log ?? [];
    expect(poll?.action.payload.type).toStrictEqual("getTime");
    expect(poll?.metadata).toBeUndefined();
  });
});

describe("gameWrapper bot failure note", () => {
  const timeOfNote = new Date("2026-11-14T09:30:00.000Z");

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(timeOfNote);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  /// A live match in play with the bot to move, its one move a turn.
  function botToMove() {
    const oneMovePerTurn: GameType<{ data: string }> = {
      setup: () => ({ data: "setup" }),
      possibleMoves: () => [{ move: "step" }],
      moves: { step: ({ G }) => { G.data = "stepped"; } },
      turn: { minMoves: 1, maxMoves: 1 },
    };
    const client = Client({ game: gameWrapper(oneMovePerTurn), numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("live");
    client.moves.setStartingPosition({ data: "startingPosition" });
    client.moves.chooseRole(JUDGE_PLAYER);
    return client;
  }

  const lastLogEntry = (client: ReturnType<typeof botToMove>) => client.getState()?.log.slice(-1)[0];

  test("puts the reason in the match log, with the time, and leaves the turn the bot's", () => {
    const client = botToMove();

    client.moves.noteBotFailure("threw: boom", false);

    expect(lastLogEntry(client)?.action.payload.type).toStrictEqual("noteBotFailure");
    expect(lastLogEntry(client)?.metadata).toStrictEqual({ time: timeOfNote.toISOString(), botFailure: "threw: boom" });
    expect(client.getState()?.G.botStuck).toBeUndefined();
    expect(client.getState()?.ctx.currentPlayer).toStrictEqual(JUDGE_PLAYER);
  });

  // The server notes the failure and then plays a move in its place, which a
  // turn limited to one move must still take.
  test("does not spend a limited turn's move", () => {
    const client = botToMove();

    client.moves.noteBotFailure("refused: step([])", false);
    client.moves.step();

    expect(client.getState()?.G.data).toStrictEqual("stepped");
    expect(client.getState()?.ctx.currentPlayer).toStrictEqual(GUESSER_PLAYER);
  });

  test("marks the bot stuck until it plays a move", () => {
    const client = botToMove();

    client.moves.noteBotFailure("no legal move", true);
    expect(client.getState()?.G.botStuck).toStrictEqual(true);

    client.moves.step();
    expect(client.getState()?.G.botStuck).toBeUndefined();
  });

  test("marks the bot stuck on a new game's opening until it sends one", () => {
    const client = Client({ game: gameWrapper(createGameWithWinAndLose(() => ({ data: "setup" }))), numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("live");

    client.moves.noteBotFailure("threw: boom", true);
    expect(client.getState()?.G.botStuck).toStrictEqual(true);

    client.moves.setStartingPosition({ data: "startingPosition" });
    expect(client.getState()?.G.botStuck).toBeUndefined();
  });

  test("keeps only the start of a long reason", () => {
    const client = botToMove();

    client.moves.noteBotFailure("x".repeat(BOT_FAILURE_REASON_MAX_LENGTH + 1), false);

    expect(lastLogEntry(client)?.metadata).toStrictEqual({ time: timeOfNote.toISOString(), botFailure: "x".repeat(BOT_FAILURE_REASON_MAX_LENGTH) });
  });

  test.each([
    ["a reason that is no string", [42, false]],
    ["no word on whether the bot is stuck", ["threw: boom"]],
  ])("is refused with %s", (_case, args) => {
    const rejected = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const client = botToMove();

    client.moves.noteBotFailure(...args);

    expect(rejected).toHaveBeenCalledOnce();
    expect(client.getState()?.log.some(entry => entry.action.payload?.type === "noteBotFailure")).toStrictEqual(false);
    rejected.mockRestore();
  });

  test("is refused from the team", () => {
    const rejected = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const client = botToMove();
    client.moves.step();

    client.moves.noteBotFailure("made up", true);

    expect(rejected).toHaveBeenCalledOnce();
    expect(client.getState()?.G.botStuck).toBeUndefined();
    rejected.mockRestore();
  });
});

describe("strategyPoints", () => {
  test("drops with each loss and stays at its floor after five", () => {
    expect([0, 1, 2, 3, 4, 5, 9].map(strategyPoints)).toStrictEqual([12, 9, 6, 4, 3, 2, 2]);
  });
});

describe("gameWrapper duration", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test.each([
    [undefined, 30],
    [20, 20],
  ])("a match given %s minutes ends %s minutes after it starts", (durationMinutes, expectedMinutes) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-21T10:00:00Z"));
    const game = gameWrapper(createGameWithWinAndLose(() => ({ data: "setup" })), undefined, { durationMinutes });
    const client = Client({ game, numPlayers: 2 });

    const G = client.getState()?.G;
    expect(G?.millisecondsRemaining).toStrictEqual(expectedMinutes * 60 * 1000);
    expect(G && new Date(G.end).getTime() - new Date(G.start).getTime()).toStrictEqual(expectedMinutes * 60 * 1000);
  });
});

// Regression: start and end each read the clock, so a millisecond passing
// between the reads made the match a millisecond longer than its duration.
test("a match's end is its start plus its duration, however the clock ticks", () => {
  let clock = Date.parse("2026-11-21T15:00:00Z");
  vi.spyOn(Date, "now").mockImplementation(() => clock++);
  onTestFinished(() => { vi.restoreAllMocks(); });
  const G = gameWrapper(createGameWithMove(vi.fn(), vi.fn())).setup?.({} as never, { durationMinutes: 25 });
  expect(Date.parse(G?.end ?? "") - Date.parse(G?.start ?? "")).toBe(25 * 60_000);
});

describe("gameWrapper abandoning the match (#111)", () => {
  const setup = () => ({ data: "asd" });

  const startGame = (client: ReturnType<typeof Client>, difficulty: "live" | "test") => {
    client.moves.chooseNewGameType(difficulty);
    client.moves.setStartingPosition({ data: "startingPosition" });
    client.moves.chooseRole(GUESSER_PLAYER);
  };

  test("between games it ends the match with no points, and reports the end", () => {
    const reports: { phase: string; points: number }[] = [];
    const client = Client({
      game: gameWrapper(createGameWithWinAndLose(setup), (report) => {
        reports.push({ phase: report.phase, points: report.G.points });
      }),
      numPlayers: 2,
    });
    client.start();
    startGame(client, "live");
    client.moves.win();

    client.moves.abandonMatch();

    expect(client.getState()?.ctx.gameover).toBe(true);
    expect(client.getState()?.G.abandoned).toBe(true);
    expect(client.getState()?.G.points).toStrictEqual(0);
    expect(client.getState()?.G.liveResults).toStrictEqual(["won"]);
    expect(reports[reports.length - 1]).toStrictEqual({ phase: "end", points: 0 });
    expect(reports.filter(report => report.phase === "end")).toHaveLength(2);
  });

  test("during a live game it loses that game too, and reports the end once", () => {
    const reports: string[] = [];
    const client = Client({
      game: gameWrapper(createGameWithWinAndLose(setup), (report) => reports.push(report.phase)),
      numPlayers: 2,
    });
    client.start();
    startGame(client, "live");

    client.moves.abandonMatch();

    expect(client.getState()?.ctx.gameover).toBe(true);
    expect(client.getState()?.G.liveResults).toStrictEqual(["lost"]);
    expect(reports.filter(phase => phase === "end")).toHaveLength(1);
  });

  test("before the first game it ends the match too", () => {
    const client = Client({ game: gameWrapper(createGameWithWinAndLose(setup)), numPlayers: 2 });
    client.start();

    client.moves.abandonMatch();

    expect(client.getState()?.ctx.gameover).toBe(true);
    expect(client.getState()?.G.liveResults).toStrictEqual([]);
  });

  test("the bot cannot end the match", () => {
    const rejected = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const client = Client({ game: gameWrapper(createGameWithWinAndLose(setup)), numPlayers: 2 });
    client.start();
    client.moves.chooseNewGameType("live"); // hands the turn to the judge

    client.moves.abandonMatch();

    expect(client.getState()?.ctx.gameover).toBeUndefined();
    expect(client.getState()?.G.abandoned).toBeUndefined();
    expect(rejected).toHaveBeenCalledOnce();
    rejected.mockRestore();
  });
});
