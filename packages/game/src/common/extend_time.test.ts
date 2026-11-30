import { Client } from "boardgame.io/client";
import { gameWrapper, type StrategyReport } from "./gamewrapper";
import { isServerOnlyMove } from "./extend_time";
import { GUESSER_PLAYER, JUDGE_PLAYER, type GameType } from "./types";
import { RelayWrapper, type RelayReport } from "../games/relay/game";

const START = new Date("2026-11-30T09:00:00.000Z");
const NOW = new Date("2026-11-30T09:10:00.000Z");

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(START);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const minutesAfterStart = (minutes: number) => new Date(START.getTime() + minutes * 60 * 1000).toISOString();

/// A game whose one move a turn ends it, so a move that used one up would
/// hand the turn to the bot.
const oneMovePerTurn: GameType<{ data: string }> = {
  setup: () => ({ data: "setup" }),
  possibleMoves: () => [{ move: "step" }],
  moves: { step: ({ G }) => { G.data = "stepped"; } },
  turn: { minMoves: 1, maxMoves: 1 },
};

describe("extending a strategy match", () => {
  function strategyClient() {
    const reports: StrategyReport<{ data: string }>["phase"][] = [];
    const client = Client({ game: gameWrapper(oneMovePerTurn, report => { reports.push(report.phase); }), numPlayers: 2 });
    client.start();
    return { client, reports };
  }

  test.each([
    ["choosing a difficulty", () => undefined],
    ["choosing a role", (client: ReturnType<typeof strategyClient>["client"]) => {
      client.moves.chooseNewGameType("live");
      client.moves.setStartingPosition({ data: "startingPosition" });
    }],
    ["playing", (client: ReturnType<typeof strategyClient>["client"]) => {
      client.moves.chooseNewGameType("live");
      client.moves.setStartingPosition({ data: "startingPosition" });
      client.moves.chooseRole(GUESSER_PLAYER);
    }],
  ])("moves the end while %s, and leaves the team its move", (_, reach) => {
    const { client, reports } = strategyClient();
    reach(client);
    const before = client.getState();
    vi.setSystemTime(NOW);

    client.moves.extendTime(15);

    const after = client.getState();
    expect(after?.G.end).toStrictEqual(minutesAfterStart(45));
    expect(after?.G.millisecondsRemaining).toStrictEqual(35 * 60 * 1000);
    expect(after?.ctx.phase).toStrictEqual(before?.ctx.phase);
    expect(after?.ctx.currentPlayer).toStrictEqual(GUESSER_PLAYER);
    expect(after?.ctx.numMoves).toStrictEqual(before?.ctx.numMoves);
    expect(after?.ctx.turn).toStrictEqual(before?.ctx.turn);
    expect(reports).toStrictEqual([]);
  });

  test("is logged with its time and the minutes", () => {
    const { client } = strategyClient();
    vi.setSystemTime(NOW);

    client.moves.extendTime(-5);

    const [entry] = client.getState()?.log.slice(-1) ?? [];
    expect(entry?.action.payload).toMatchObject({ type: "extendTime", args: [-5] });
    expect(entry?.metadata).toStrictEqual({ time: NOW.toISOString(), extendedByMinutes: -5 });
    expect(client.getState()?.G.end).toStrictEqual(minutesAfterStart(25));
  });

  test.each([
    ["in the judge's turn", JUDGE_PLAYER, 5],
    ["for less than a whole minute", GUESSER_PLAYER, 0.5],
    ["for no number", GUESSER_PLAYER, "5"],
  ])("is refused %s", (_, playerID, minutes) => {
    const rejected = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { client } = strategyClient();
    if (playerID === JUDGE_PLAYER) client.moves.chooseNewGameType("live");
    const before = client.getState();

    client.moves.extendTime(minutes);

    expect(rejected).toHaveBeenCalledOnce();
    expect(client.getState()?._stateID).toStrictEqual(before?._stateID);
    expect(client.getState()?.G.end).toStrictEqual(minutesAfterStart(30));
  });
});

describe("extending a relay", () => {
  function relayClient() {
    const reports: RelayReport[] = [];
    const client = Client({ game: RelayWrapper(report => { reports.push(report); }), numPlayers: 2 });
    client.start();
    return { client, reports };
  }

  test.each([
    ["before it starts", () => undefined],
    ["between answers", (client: ReturnType<typeof relayClient>["client"]) => {
      client.moves.startGame();
      client.moves.firstProblem("first problem text", [2, 3], "");
      client.moves.submitAnswer(120);
      client.moves.nextTry(1);
    }],
  ])("moves the end %s, and sends no step report", (_, reach) => {
    const { client, reports } = relayClient();
    reach(client);
    const before = client.getState();
    reports.length = 0;
    vi.setSystemTime(NOW);

    client.moves.extendTime(15);

    const after = client.getState();
    expect(after?.G.end).toStrictEqual(minutesAfterStart(75));
    expect(after?.G.millisecondsRemaining).toStrictEqual(65 * 60 * 1000);
    expect(after?.ctx.phase).toStrictEqual(before?.ctx.phase);
    expect(after?.ctx.currentPlayer).toStrictEqual(GUESSER_PLAYER);
    expect(after?.ctx.turn).toStrictEqual(before?.ctx.turn);
    expect(after?.G.answer).toBeNull();
    expect(after?.log.slice(-1)[0]?.metadata).toStrictEqual({ time: NOW.toISOString(), extendedByMinutes: 15 });
    expect(reports).toStrictEqual([]);
  });

  test("is refused in the judge's turn", () => {
    const rejected = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { client } = relayClient();
    client.moves.startGame();

    client.moves.extendTime(5);

    expect(rejected).toHaveBeenCalledOnce();
    expect(client.getState()?.G.end).toStrictEqual(minutesAfterStart(60));
  });
});

test("only the extension is a move the server alone makes", () => {
  expect(isServerOnlyMove("extendTime")).toBe(true);
  expect(isServerOnlyMove("getTime")).toBe(false);
  expect(isServerOnlyMove(undefined)).toBe(false);
});
