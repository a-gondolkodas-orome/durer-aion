import { Trans, useTranslation } from 'react-i18next';
import { type StrategyGameConfig, testVariantLabel, fullVariantLabel } from 'strategy-game-factory';
import { BoardClient, getPlayerStepDescription } from '../pebble-pile';
import type { Board } from '../gameplay';
import { generateStartBoard, generateTestStartBoard, moves } from './gameplay';
import { randomBotStrategy, smartBotStrategy } from './bot-strategy';

const Rule = () => {
  const { t } = useTranslation('single-pile-removal');
  return <Trans t={t} i18nKey="doublingReduction.rule" />;
};

export const doublingReductionConfig: StrategyGameConfig<Board> = {
  presentation: {
    rule: <Rule />,
    getPlayerStepDescription
  },
  BoardClient,
  gameplay: { moves },
  variants: [
    {
      botStrategy: randomBotStrategy,
      generateStartBoard: generateTestStartBoard,
      label: testVariantLabel
    },
    {
      botStrategy: smartBotStrategy,
      generateStartBoard,
      label: fullVariantLabel,
      isDefault: true
    }
  ]
};
