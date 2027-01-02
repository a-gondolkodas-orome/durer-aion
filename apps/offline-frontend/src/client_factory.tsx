import { ClientRelayWithBot, ClientWithBot } from "./myclient";
import { GameStateMixin, GameType } from "game";
import type { RelayOptions, StrategyOptions } from "game";
import type { BotStrategy, MyGameState as RelayGameState, RelayMoveArgs } from "game";
import type { RelayBoard, StrategyBoard, StrategyDescription } from "common-frontend";

export const ClientFactory = function<
T_SpecificGameState
, T_SpecificPosition> (
  game: GameType<T_SpecificGameState> & { name: string },
  board: StrategyBoard<T_SpecificGameState>,
  strategy: BotStrategy<T_SpecificGameState & GameStateMixin, T_SpecificPosition>,
  description: StrategyDescription,
  options?: StrategyOptions,
  ) {
  const ClientWithBotComponent = ClientWithBot(game, board, strategy, description, options);
  return {
    ClientWithBot: function () {
      return (<>
        <ClientWithBotComponent playerID='0' />
      </>);
    },
  };
};

export const ClientFactoryRelay = function (
  gameName: string,
  board: RelayBoard,
  strategy: BotStrategy<RelayGameState, RelayMoveArgs>,
  options?: RelayOptions,
  ) {
  const ClientWithBotComponent = ClientRelayWithBot(gameName, board, strategy, options);
  return {
    ClientWithBot: function () {
      return (<>
        <ClientWithBotComponent playerID='0' />
      </>);
    },
  };
};
