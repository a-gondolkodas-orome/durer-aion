import { Trans, useTranslation } from 'react-i18next';
import type { StrategyGameConfig } from 'strategy-game-factory';
import { BoardClient, getPlayerStepDescription } from '../pebble-pile';
import type { Board } from '../gameplay';
import { generateStartBoard, moves } from './gameplay';
import { smartBotStrategy } from './bot-strategy';

const Rule = () => {
  const { t } = useTranslation('single-pile-removal');
  return <Trans t={t} i18nKey="threeMore.rule" />;
};

export const threeMoreConfig: StrategyGameConfig<Board> = {
  presentation: {
    rule: <Rule />,
    getPlayerStepDescription
  },
  BoardClient,
  gameplay: { moves },
  variants: [{ botStrategy: smartBotStrategy, generateStartBoard }]
};
