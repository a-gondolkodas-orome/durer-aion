import { Trans, useTranslation } from 'react-i18next';
import { type StrategyGameConfig, testVariantLabel, fullVariantLabel } from 'strategy-game-factory';
import { BoardClient } from '../board-client';
import { smartBotStrategy, randomBotStrategy } from './bot-strategy';
import { generateStartBoard, generateTestStartBoard, moves, type Board } from './gameplay';

const Rule = () => {
  const { t } = useTranslation('pile-splitting-games');
  return <Trans t={t} i18nKey="rule.four" />;
};

const StepDescription = () => {
  const { t } = useTranslation('pile-splitting-games');
  return t('step.four');
};

export const pileSplitter4Config: StrategyGameConfig<Board> = {
  presentation: {
    rule: <Rule />,
    getPlayerStepDescription: () => <StepDescription />
  },
  BoardClient,
  gameplay: { moves },
  variants: [
    {
      botStrategy: randomBotStrategy,
      generateStartBoard: generateTestStartBoard,
      label: testVariantLabel
    },
    { botStrategy: smartBotStrategy, generateStartBoard, label: fullVariantLabel, isDefault: true }
  ]
};
