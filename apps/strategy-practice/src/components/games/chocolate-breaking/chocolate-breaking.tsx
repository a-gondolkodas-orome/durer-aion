import { Trans, useTranslation } from 'react-i18next';
import { range } from 'lodash';
import {
  type StrategyGameConfig,
  testVariantLabel,
  fullVariantLabel,
  type BoardClientProps,
  type Ctx,
  GameBoard,
  useHoverPreview
} from 'strategy-game-factory';
import { smartBotStrategy, randomBotStrategy } from './bot-strategy';
import {
  generateStartBoard,
  generateTestStartBoard,
  moves,
  safeBreaks,
  type Board,
  type Move,
  type Piece
} from './gameplay';

const CELL = 30; // px per chocolate cell
const CUT = 18; // px hit area of a cut line

// A cut's hit area, centred on its line across the piece.
const cutStyle = ({ dir, pos }: Move, w: number, h: number) => dir === 'v'
  ? { left: pos * CELL, top: 0, height: h * CELL, width: CUT, transform: 'translateX(-50%)' }
  : { left: 0, top: pos * CELL, width: w * CELL, height: CUT, transform: 'translateY(-50%)' };

// Resting state shows a dashed "break here" guide so the cut lines are
// discoverable without hovering (e.g. on touch screens); the selected cut
// becomes a solid blue line.
const cutLineClass = (dir: Move['dir'], active: boolean) => active
  ? `bg-blue-600 rounded-full ${dir === 'v' ? 'w-1 h-full' : 'h-1 w-full'}`
  : dir === 'v'
    ? 'h-full border-l-2 border-dashed border-amber-100/70 dark:border-amber-100/40'
    : 'w-full border-t-2 border-dashed border-amber-100/70 dark:border-amber-100/40';

const PieceView = ({ piece, ctx, hovered, setHovered, clearHovered, onActivate }: {
  piece: Piece;
  ctx: Ctx;
  hovered: Move | null;
  setHovered: (h: Move) => void;
  clearHovered: () => void;
  onActivate: (move: Move) => void;
}) => {
  const { w, h } = piece;
  const breaks = safeBreaks(piece);

  const hoveredHere = ctx.isClientMoveAllowed && hovered?.id === piece.id
    ? breaks.find(br => br.dir === hovered.dir && br.pos === hovered.pos)
    : undefined;

  const label = hoveredHere
    ? `${w}×${h} → ${hoveredHere.a.w}×${hoveredHere.a.h} + ${hoveredHere.b.w}×${hoveredHere.b.h}`
    : `${w}×${h}`;

  return (
    <div className="flex flex-col items-center m-1.5">
      <div className="relative" style={{ width: w * CELL, height: h * CELL }}>
        <div
          className="grid w-full h-full"
          style={{ gridTemplateColumns: `repeat(${w},1fr)`, gridTemplateRows: `repeat(${h},1fr)` }}
        >
          {range(w * h).map(i => (
            <div key={i} className="border border-amber-950/60 bg-amber-700 dark:bg-amber-800" />
          ))}
        </div>
        {ctx.isClientMoveAllowed && breaks.map(br => {
          const active = hoveredHere?.dir === br.dir && hoveredHere?.pos === br.pos;
          const cut = { id: piece.id, dir: br.dir, pos: br.pos };
          return (
            <button
              key={`${br.dir}${br.pos}`}
              className="absolute flex items-center justify-center cursor-pointer touch-manipulation"
              style={cutStyle(cut, w, h)}
              aria-label={`${w}×${h} → ${br.a.w}×${br.a.h} + ${br.b.w}×${br.b.h}`}
              onClick={() => onActivate(cut)}
              onFocus={() => setHovered(cut)}
              onBlur={clearHovered}
              onPointerEnter={e => { if (e.pointerType === 'mouse') setHovered(cut); }}
              onPointerLeave={e => { if (e.pointerType === 'mouse') clearHovered(); }}
            >
              <span className={`transition-colors ${cutLineClass(br.dir, active)}`} />
            </button>
          );
        })}
      </div>
      {/* The label takes no width of its own: the preview is wider than a
          narrow piece, and if it widened the piece the row could rewrap, move
          the piece from under the pointer, end the hover and shrink back —
          the pieces then jump back and forth. So it overflows, over its
          neighbours' labels, on a page-coloured backing. */}
      <div className="relative h-4 mt-1" style={{ width: w * CELL }}>
        <p
          className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-xs ${
            hoveredHere
              ? 'z-10 px-1 rounded bg-white dark:bg-slate-950 text-blue-700 dark:text-blue-400'
              : 'text-slate-500'
          }`}
        >
          {label}
        </p>
      </div>
    </div>
  );
};

const BoardClient = ({ board, ctx, moves }: BoardClientProps<Board>) => {
  const { value: hovered, set: setHovered, clear: clearHovered } = useHoverPreview<Move>(ctx.moveCount);

  // A cut is broken once it is the highlighted one: on desktop hover/focus
  // highlights it so a single click/Enter breaks straight away; on touch the
  // first tap highlights (showing the preview) and the second tap confirms.
  // The guard stays: the first tap only moves local highlight state, which the
  // engine's move check does not cover.
  const onActivate = (move: Move) => {
    if (!ctx.isClientMoveAllowed) return;
    const isSelected = hovered?.id === move.id
      && hovered?.dir === move.dir && hovered?.pos === move.pos;
    if (isSelected) moves.breakPiece(board, move);
    else setHovered(move);
  };

  return (
    <GameBoard>
      <div className="flex flex-wrap justify-center items-start">
        {board.pieces.map(piece => (
          <PieceView
            key={piece.id}
            piece={piece}
            ctx={ctx}
            hovered={hovered}
            setHovered={setHovered}
            clearHovered={clearHovered}
            onActivate={onActivate}
          />
        ))}
      </div>
    </GameBoard>
  );
};

const Rule = () => {
  const { t } = useTranslation('chocolate-breaking');
  return <Trans t={t} i18nKey="rule" />;
};

const StepDescription = () => {
  const { t } = useTranslation('chocolate-breaking');
  return t('step');
};

export const chocolateBreakingConfig: StrategyGameConfig<Board> = {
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
    {
      botStrategy: smartBotStrategy,
      generateStartBoard,
      label: fullVariantLabel,
      isDefault: true
    }
  ]
};
