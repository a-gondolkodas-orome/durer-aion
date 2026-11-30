import type { FnContext, PlayerID } from 'boardgame.io';
import { INVALID_MOVE } from 'boardgame.io/core';
import type { MoveLogMetadata } from './timestamp';
import { GUESSER_PLAYER, type GameStateTimer } from './types';

/// The organisers' extension of a running match (#862). Only the server makes
/// it, signing it with the team's credentials on the team's seat, so a client
/// sending it is refused before boardgame.io sees it (`socket_guard.ts`).
export const EXTEND_TIME_MOVE = "extendTime";

/// Whether a move is one only the server makes, whatever credentials it
/// carries.
export function isServerOnlyMove(type: unknown): boolean {
  return type === EXTEND_TIME_MOVE;
}

/// What an extension adds to its entry in the match log, beside the time.
export interface ExtendTimeLogMetadata extends MoveLogMetadata {
  extendedByMinutes: number;
}

function extendTime({ G, playerID, log }: FnContext<GameStateTimer> & { playerID: PlayerID }, minutes: unknown) {
  if (playerID !== GUESSER_PLAYER || typeof minutes !== 'number' || !Number.isInteger(minutes)) {
    return INVALID_MOVE;
  }
  const end = new Date(G.end).getTime() + minutes * 60 * 1000;
  G.end = new Date(end).toISOString();
  G.millisecondsRemaining = end - Date.now();
  log.setMetadata({ time: new Date().toISOString(), extendedByMinutes: minutes } satisfies ExtendTimeLogMetadata);
}

/// Not a step of the match, so it does not use up the team's move: the turn
/// hooks still run after it, and find nothing to do.
export const extendTimeMove = { move: extendTime, noLimit: true };
