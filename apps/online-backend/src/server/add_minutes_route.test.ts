import * as http from "node:http";
import type { AddressInfo } from "node:net";
import Koa from "koa";
import Router from "@koa/router";
import type { LogEntry, Server as Bgio, State, StorageAPI } from "boardgame.io";
import { createMatch } from "boardgame.io/internal";
import { Server } from "boardgame.io/server";
import { gameWrapper, GUESSER_PLAYER, type GameType } from "game";
import type { TeamsRepository } from "./db";
import type { TeamModel } from "./model";
import { ADMIN_USER, requireAdmin } from "./admin_session";
import { configureTeamsRouter } from "./router";
import { SocketIOButBotMoves } from "../socketio_botmoves";
import { registry } from "problem-bank/all";

const TEAM_ID = "8eae8669-125c-42e5-8b49-89afbac31679";
const MATCH_ID = "0EKBiMgbJ5A";
const PASSWORD = "organiser-password";
const CREDENTIALS = `Basic ${Buffer.from(`${ADMIN_USER}:${PASSWORD}`).toString("base64")}`;
const TEAM_SECRET = "team-secret";

/** A strategy game whose one move a turn hands the turn to the bot. */
const steps: GameType<{ data: string }> = {
  setup: () => ({ data: "setup" }),
  possibleMoves: () => [{ move: "step" }],
  moves: { step: ({ G }) => { G.data = "stepped"; } },
  turn: { minMoves: 1, maxMoves: 1 },
};
const game = { ...gameWrapper(steps), name: "a-hosted-game" };

/** The transport, with the channel the boards subscribe to open to the test. */
class WatchedTransport extends SocketIOButBotMoves {
  published(matchID: string): State[] {
    const states: State[] = [];
    this.pubSub.subscribe(`MATCH-${matchID}`, ({ args }) => { states.push(args[1] as State); });
    return states;
  }
}

// A match the route may not extend is a conflict with the match's state, not
// a route the server lacks: 409, with a code saying which conflict. What it
// may extend, it extends with a move through `Master`, as any other (#862).
describe("POST /game/admin/:matchId/addminutes/:minutes", () => {
  const servers: http.Server[] = [];

  afterEach(async () => {
    await Promise.all(servers.splice(0).map(server => new Promise(resolve => server.close(resolve))));
    vi.restoreAllMocks();
  });

  /** boardgame.io's own storage, credential check and the app's transport,
   *  with one match of the team's in it, the team to move. */
  function match(end?: string) {
    // The transport, as server.ts builds it; boardgame.io keeps the match
    // queues and the channel boards subscribe to on it.
    const transport = new WatchedTransport({}, {});
    // Set, rather than left out, so the server does not warn about CORS.
    const { app } = Server({ games: [game], transport, origins: [] });
    const db = app.context.db as StorageAPI.Sync;
    const created = createMatch({ game, numPlayers: 2, unlisted: true, setupData: undefined });
    if ("setupDataError" in created) throw new Error(created.setupDataError);
    created.metadata.players[0].name = TEAM_ID;
    created.metadata.players[0].credentials = TEAM_SECRET;
    // boardgame.io freezes the state it initialises.
    const initialState = end === undefined ? created.initialState : { ...created.initialState, G: { ...created.initialState.G, end } };
    db.createMatch(MATCH_ID, { ...created, initialState });
    const stored = () => db.fetch(MATCH_ID, { state: true, log: true }) as { state: State, log: LogEntry[] };
    const published = transport.published(MATCH_ID);
    return { transport, db, auth: app.context.auth, stored, published };
  }

  type Match = ReturnType<typeof match>;

  /** The team's move, as its board sends it. */
  const teamMove = ({ transport, db, auth, stored }: Match, type: string, args: unknown[] = []) =>
    transport.makeServerMove({ db, auth }, game, MATCH_ID, stored().state, { playerID: GUESSER_PLAYER, credentials: TEAM_SECRET, type, args });

  async function addMinutes(
    { transport, db, auth }: Match,
    team: Partial<TeamModel>,
    { minutes = "5", games = [game] }: { minutes?: string, games?: { name: string }[] } = {},
  ) {
    const teams = { getTeam: vi.fn().mockResolvedValue(team) } as unknown as TeamsRepository;
    const app = new Koa<Koa.DefaultState, Bgio.AppCtx>();
    Object.assign(app.context, { db, auth, durer_transport: transport });
    const router = new Router<Koa.DefaultState, Bgio.AppCtx>();
    configureTeamsRouter(router, teams, games as never, requireAdmin(PASSWORD), registry);
    app.use(router.routes());
    const handle = app.callback();
    const server = http.createServer((req, res) => { void handle(req, res); }).listen(0, "127.0.0.1");
    servers.push(server);
    await new Promise(resolve => server.once("listening", resolve));
    const { port } = server.address() as AddressInfo;
    return fetch(
      `http://127.0.0.1:${port}/game/admin/${MATCH_ID}/addminutes/${minutes}`,
      { method: "POST", headers: { authorization: CREDENTIALS } },
    );
  }

  const strategyTeam = (): Partial<TeamModel> =>
    ({ relayMatchID: null, strategyMatchID: MATCH_ID, other: "", save: vi.fn(), toJSON: () => ({}) as never });

  const extensions = (log: LogEntry[]) => log.filter(entry => entry.action.payload?.type === "extendTime");

  it("moves the end through a logged move, and publishes it to the boards", async () => {
    const m = match();
    const before = m.stored().state;
    const team = strategyTeam();

    const response = await addMinutes(m, team);

    expect(response.status).toBe(200);
    const { state, log } = m.stored();
    const end = new Date(new Date(before.G.end).getTime() + 5 * 60 * 1000).toISOString();
    expect(state.G.end).toBe(end);
    expect(state._stateID).toBe(before._stateID + 1);
    expect(state.ctx.currentPlayer).toBe(GUESSER_PLAYER);
    expect(state.ctx.numMoves).toBe(before.ctx.numMoves);
    expect(extensions(log).map(entry => [entry.action.payload.args, entry.metadata?.extendedByMinutes])).toStrictEqual([[[5], 5]]);
    expect(m.published.map(published => published.G.end)).toStrictEqual([end]);
    expect(await response.json()).toMatchObject({ updatedEndTime: end, matchID: MATCH_ID });
    expect(team.other).toBe(`te[${MATCH_ID}]:5`);
  });

  it("refuses a match that is no longer the team's", async () => {
    const response = await addMinutes(match(), { relayMatchID: "another", strategyMatchID: null });

    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ code: "STALE_MATCH_ID" });
  });

  it("refuses a match that is over", async () => {
    const response = await addMinutes(match("2001-01-01T01:00:00Z"), strategyTeam());

    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ code: "MATCH_FINISHED" });
  });

  it("refuses minutes that are not a whole number, and leaves the match alone", async () => {
    const m = match();
    const before = m.stored().state;

    const response = await addMinutes(m, strategyTeam(), { minutes: "1.5" });

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ code: "INVALID_MINUTES" });
    expect(m.stored().state).toStrictEqual(before);
  });

  // A match stored under a game name the server no longer hosts, such as one
  // started before the games were renamed (#797).
  it("refuses a running match no hosted game plays, and leaves its time alone", async () => {
    const m = match();
    const before = m.stored().state;

    const response = await addMinutes(m, strategyTeam(), { games: [] });

    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({ code: "GAME_NOT_FOUND" });
    expect(m.stored().state).toStrictEqual(before);
  });

  // The extension is the team's move, and the judge's turn is not the team's.
  // On the match's queue a bot turn asked for has already been played, so one
  // still open is a lost turn (#133), which the next sync takes.
  it("refuses while the match waits on the judge, and leaves the match alone", async () => {
    const m = match();
    await teamMove(m, "chooseNewGameType", ["live"]);
    const before = m.stored();

    const response = await addMinutes(m, strategyTeam());

    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ code: "WAITING_ON_JUDGE" });
    expect(m.stored()).toStrictEqual(before);
  });

  // A move on the match's queue reads the stored state, then writes it with
  // the next state ID. An extension built from that same state would claim the
  // same ID, and storage keeps only the first of two such writes (#655).
  it("waits for a move in flight, and keeps both it and the extension", async () => {
    const m = match();
    const fetched = vi.spyOn(m.db, "fetch");
    const queue = m.transport.getMatchQueue(MATCH_ID);
    let finishMove: () => void = () => undefined;
    const moveDone = queue.add(async () => {
      await new Promise<void>(resolve => { finishMove = resolve; });
      await teamMove(m, "getTime");
    });
    const reachedQueue = new Promise<void>(resolve => {
      const add = queue.add.bind(queue);
      vi.spyOn(queue, "add").mockImplementation(((job: () => Promise<unknown>) => { resolve(); return add(job); }) as typeof queue.add);
    });

    const response = addMinutes(m, strategyTeam());
    // A route that does not queue answers before it would reach the queue.
    expect(await Promise.race([reachedQueue.then(() => "queued"), response.then(() => "answered")])).toBe("queued");
    // Queued behind the move, the route has not read the match.
    expect(fetched).not.toHaveBeenCalled();
    finishMove();
    await moveDone;

    expect((await response).status).toBe(200);
    const { state, log } = m.stored();
    expect(state._stateID).toBe(2);
    expect(log.map(entry => entry.action.payload?.type)).toStrictEqual(["getTime", "extendTime"]);
  });
});
