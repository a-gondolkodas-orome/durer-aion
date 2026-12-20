import { Client } from 'boardgame.io/react';
import { botWrapper, RelayWrapper } from 'game';
import type { BotStrategy, MyGameState as RelayGameState, RelayMoveArgs, RelayReport } from 'game';
import type { RelayBoard } from '../common/myclient';
import { localWithBots } from '../common/local-with-bots';
import { matchStorageKey } from '../client/utils/storage-keys';

/** What a local relay is played with. */
export interface LocalRelayOptions {
  /** Keys the saved match: each set keeps its own. */
  gameName: string;
  board: RelayBoard;
  /** The judge, `relayStrategy` of `game/relay-judge` over the set's problems,
   *  which the host builds: this package is in the live client, which does
   *  not import the judge (eslint.config.mjs). */
  judge: BotStrategy<RelayGameState, RelayMoveArgs>;
  durationMinutes?: number;
  /** The reducer's report callback, `LocalRelayRepository.handleGameReport`:
   *  the wrapper's default does nothing, which records 0 for every run. */
  onReport: (report: RelayReport) => void;
}

/// A relay played in the browser, the judge as the second player, the match
/// saved in localStorage. The team plays as player 0.
export function localRelayClient({ gameName, board, judge, durationMinutes, onReport }: LocalRelayOptions) {
  const LocalClient = Client({
    game: RelayWrapper(onReport, { durationMinutes }),
    board,
    multiplayer: localWithBots({
      bots: { '1': botWrapper(judge) },
      storageKey: matchStorageKey(gameName),
    }),
    numPlayers: 2,
  });
  return function LocalRelayClient() {
    return <LocalClient playerID='0'/>;
  };
}
