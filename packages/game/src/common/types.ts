import { Ctx, DefaultPluginAPIs, Game, MoveMap, TurnConfig } from "boardgame.io";
import type { LiveGameResult, Localizable } from "schemas";

// boardgame.io does not export its plugin APIs by name. Taking them off the
// context type it does export keeps this out of the package's build layout,
// which is not an API and can be rearranged by a patch release.
export type RandomAPI = DefaultPluginAPIs['random'];

// boardgame.io's own Game interface defaults its generics to `any`; a caller
// that spells that out trips no-explicit-any on bgio's defaults rather than on
// a choice of ours. One caged alias keeps the ban meaningful everywhere else.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyBgioGame = Game<any, Record<string, unknown>, any>;

export enum PlayerIDType {
  GUESSER_PLAYER = '0',
  JUDGE_PLAYER = '1',
};
export function otherPlayer(playerID: PlayerIDType): PlayerIDType {
  return playerID === GUESSER_PLAYER ? JUDGE_PLAYER : GUESSER_PLAYER;
}

export const { GUESSER_PLAYER, JUDGE_PLAYER } = PlayerIDType;

/// A practice ("test") game or a scored ("live") one. The team's client sends
/// this as a move argument, so the move checks it against the list at runtime.
export const DIFFICULTIES = ['test', 'live'] as const;
export type Difficulty = typeof DIFFICULTIES[number];

export function isDifficulty(value: unknown): value is Difficulty {
  return DIFFICULTIES.some(it => it === value);
}

export interface GameStateMixin extends GameStateTimer {
  firstPlayer: null | PlayerIDType;
  winner: PlayerIDType | "draw" | null;
  difficulty: null | undefined | Difficulty;
  numberOfTries: number;
  numberOfLoss: number;
  winningStreak: number;
  points: number;
  // Every live game in order; gameWrapper's play phase appends to it and says
  // when a game cut off by the time is included. The games never touch it.
  liveResults: LiveGameResult[];
  // The team ended the match itself (#111). Absent otherwise, and in a match
  // played before the field existed.
  abandoned?: true;
  // Set while the bot failed to move and nothing was played in its place, so
  // the match waits on it; absent otherwise. gameWrapper's `noteBotFailure`.
  botStuck?: boolean;
}

// `satisfies` makes this list exhaustive and exact: a key added to the mixin
// and missing here, or one here that the mixin lacks, fails the typecheck.
const GAME_STATE_MIXIN_KEYS: ReadonlySet<string> = new Set(Object.keys({
  millisecondsRemaining: true,
  start: true,
  end: true,
  firstPlayer: true,
  winner: true,
  difficulty: true,
  numberOfTries: true,
  numberOfLoss: true,
  winningStreak: true,
  points: true,
  liveResults: true,
  finishedAt: true,
  abandoned: true,
  botStuck: true,
} satisfies Record<keyof GameStateMixin, true>));

/// A starting position arrives as a move argument and is merged into `G`, so
/// it must be an object naming only the game's own keys: one naming a mixin
/// key would rewrite the score or the clock.
export function isOwnGameState(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    && Object.keys(value).every(key => !GAME_STATE_MIXIN_KEYS.has(key));
}

/// What winning twice in a row earns, by the live games lost before: the last
/// entry stands for that many losses or more. A team that never wins twice in
/// a row scores 0.
export const STRATEGY_POINTS_BY_LOSSES = [12, 9, 6, 4, 3, 2] as const;

export function strategyPoints(numberOfLoss: number): number {
  return STRATEGY_POINTS_BY_LOSSES[Math.min(numberOfLoss, STRATEGY_POINTS_BY_LOSSES.length - 1)];
}

/**
 * A match's live games, with the one the time ran out in when `timedOut` says
 * the match is over by its time and no move ended it. The game records that
 * one only when a move lands past the grace (gameWrapper's play phase), which a
 * team whose board shows the time up, or which has closed the tab, never makes.
 * A live game is counted in `numberOfTries` when it starts and has a result
 * once it ends, so one more try than results is a game still being played.
 */
export function liveResultsAtEnd<G extends Partial<Pick<GameStateMixin, "numberOfTries" | "liveResults">>>(
  G: G,
  timedOut: boolean,
): G["liveResults"] {
  if (!timedOut || G.liveResults === undefined || G.numberOfTries === undefined) return G.liveResults;
  return G.numberOfTries > G.liveResults.length ? [...G.liveResults, "unfinished"] : G.liveResults;
}

export interface GameStateTimer {
  millisecondsRemaining: number;
  start: string;
  end: string;
  // When the match ended, if that was before `end`: absent while it runs, in a
  // match that ran out of time, and in one played before the field existed.
  finishedAt?: string;
}

/// Each wrapper's game-level `onEnd`, which boardgame.io runs however the
/// match ends: a winning move, the judge's last relay answer, or a move past
/// the time. Only an early end is stamped — a match that ran out of time ended
/// at `end`, whenever the move that closed it came.
export function recordFinish(G: GameStateTimer): void {
  if (Date.now() < new Date(G.end).getTime()) G.finishedAt = new Date().toISOString();
}

export type SetupFunction<G> = () => G;
/// One entry of what `possibleMoves` returns: a move's name and the arguments
/// to call it with. The narrowest of boardgame.io's `AiEnumerate` variants,
/// which is the only one the games and the bots use — the bots index into a
/// move's `args` themselves, so they need it named rather than widened.
export interface PossibleMove {
  move: string;
  args?: unknown[];
}

/// What a bot answers in the `startNewGame` phase: the opening position of the
/// next game, which only the game's own half of the state may make up.
export type StartingPositionMove<G> = [[G], 'setStartingPosition'];

export function startingPositionMove<G>(position: G): StartingPositionMove<G> {
  return [[position], 'setStartingPosition'];
}

/// What the strategy wrapper says around a game's board that only the game
/// knows. It sits with the rules rather than the board, so the server and the
/// bot read the same game the screen describes; a step that depends on part of
/// a move is a move of its own, kept in `G`, for the description to read. Each
/// text is one for every language or one per language the game lists
/// (`strategyGames`).
export interface GamePresentation<G> {
  /// The two roles, the first player's first: on the buttons the team chooses
  /// with, and wherever the screen says which one it chose. So each is a short
  /// noun phrase naming the role ("Kezdő (2 X)", "Cápa"), not a sentence about
  /// the choice. Without them the roles are only who starts, worded by the
  /// wrapper.
  roleLabels?: readonly [Localizable<string>, Localizable<string>];
  /// Whether the opening position the bot sends differs from game to game.
  /// Only then do the texts ask the team to look at it before choosing a role,
  /// and say that a live game may start from another one than practice did.
  startVaries?: boolean;
  /// What the team does next on its turn in `play`, under "Ti jöttök!", as the
  /// practice site's game of the same name says it.
  getPlayerStepDescription?: (args: { G: G & GameStateMixin, ctx: Ctx }) => Localizable<string>;
}

/// GameWrapper's mixin.
/// setup() is defined here, as it returns G instead of G & WrapperState
interface GameMixin<G> extends GamePresentation<G> {
  /// Every move the player may make in this state, each one the game accepts
  /// as it stands — halfway through a turn of several moves too. The server
  /// plays one of them at random when the bot's own move fails.
  possibleMoves: (G: G, ctx: Ctx, playerID: PlayerIDType) => PossibleMove[];
  setup: SetupFunction<G>,
}

/// Base structure, passed through directly to boardgame.io.
/// No `name`: the host names the match, `strategyGameName(gameId)` online and
/// one per competition in the offline dry run, so a game has none to give.
interface WrappableGame<G = unknown, PluginAPIs extends Record<string, unknown> = Record<string, unknown>> {
  minPlayers?: number;
  maxPlayers?: number;
  moves?: MoveMap<G, PluginAPIs>;
  turn?: TurnConfig<G, PluginAPIs>;
}

export type GameType<G> = WrappableGame<G & GameStateMixin> & GameMixin<G>;

/// Allows typing: change ctx.currentPlayer -> currentPlayer(ctx)
export function currentPlayer(ctx: Ctx): PlayerIDType {
  return ctx.currentPlayer as PlayerIDType;
}

/// Whether the position on the board is the bot's doing: its turn is the one
/// that just ended, or its move won. A board that marks the bot's last move by
/// what it took away shows the mark only then (#714): once the team has moved
/// too, it no longer matches the position. A game the time ended mid-turn
/// counts as the turn's player's to move. A draw is never the bot's.
export function botMovedLast(G: Pick<GameStateMixin, 'winner'>, ctx: Pick<Ctx, 'currentPlayer'>): boolean {
  if (G.winner !== null) return G.winner === JUDGE_PLAYER;
  return ctx.currentPlayer !== JUDGE_PLAYER;
}

/// Records who won the game in `play`, and in a live game the team's streak
/// and losses. True when the win is the team's second in a row, which earns the
/// match's points; the game's move then ends the match.
export function recordWinner(G: GameStateMixin, winner: PlayerIDType): boolean {
  G.winner = winner;
  if (G.difficulty !== 'live') return false;
  if (winner === JUDGE_PLAYER) {
    G.winningStreak = 0;
    G.numberOfLoss += 1;
    return false;
  }
  G.winningStreak += 1;
  if (G.winningStreak < 2) return false;
  G.points = strategyPoints(G.numberOfLoss);
  return true;
}
