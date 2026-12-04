import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Stack, Tooltip, alpha, useMediaQuery } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import RefreshIcon from "@mui/icons-material/Refresh";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import InsertChartOutlinedIcon from "@mui/icons-material/InsertChartOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import TimerOutlinedIcon from "@mui/icons-material/TimerOutlined";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import UndoIcon from "@mui/icons-material/Undo";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Countdown, ENDED_CLOCK, OfflineClockNote, useMsRemaining } from "../client/components/Countdown";
import { EndDialog } from "../client/components/EndCard";
import { ConfirmDialog } from "../client/components/ConfirmDialog";
import { useOfferEndRound } from "../client/components/end-round";
import type { ConfirmDialogInterface } from "../client/components/ConfirmDialog";
import { StrategyEndTable } from "../client/components/StrategyEndTable";
import { LIVE_COLOUR, LiveGameCell, LiveGameRun } from "../client/components/ResultTables";
import { useBackToHome, useTeamState } from "../client/hooks/user-hooks";
import { useClientRepo } from "../client/client-repo-context";
import { asStrategyWrapperMoves } from "../client/match-moves";
import type { StrategyWrapperMoves } from "../client/match-moves";
import { GUESSER_PLAYER, JUDGE_PLAYER, PHASE, STRATEGY_POINTS_BY_LOSSES, strategyPoints } from "game";
import type { Difficulty, GamePresentation, GameStateMixin } from "game";
import type { LiveGameResult, MatchStatus } from "schemas";
import type { BoardProps } from "boardgame.io/react";
import type { AnimationEvent, KeyboardEvent, MouseEvent, ReactNode } from "react";
import { useTheme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { inLanguage, type Localizable } from "schemas";
import { useUiLanguage } from "../client/hooks/ui-language";
import { boardState, chosenRole, matchStage } from "./match-stage";
import type { BoardState } from "./match-stage";

/// What boardgame.io hands a strategy game's board: the game's own state as
/// gameWrapper extends it, plus the client API. The wrapper passes its props
/// through untouched, so a board may read anything bgio put there.
export type StrategyBoardProps<G> = BoardProps<G & GameStateMixin>;
export type StrategyBoard<G> = (props: StrategyBoardProps<G>) => ReactNode;

/// A game's rules text, one for every language or one per language; the board
/// shows the page's.
export type StrategyDescription = Localizable<ReactNode>;

// The screen has a fixed frame, the header strip, and one game area, which is
// all that changes from state to state. The mode's colour is kept to the game
// area's top edge and its mode line; solid against dashed, a filled dot
// against a hollow one, so the mode reads without telling colours apart.
const LIVE = LIVE_COLOUR;
const LIVE_DARK = '#9a3412';
const PRACTICE = '#475569';
const PRACTICE_BORDER = '#64748b';
const WIN = '#1b5e20';
const LOSS = '#8e1b10';
const MUTED = '#57606a';
const LINE = '#d0d7de';

/// The status line's colour: a wait, a result, or neither. Green is kept for
/// a win, so the team's turn is in the plain colour like any other step.
type Tone = 'plain' | 'wait' | 'won' | 'lost';

const pointsText = (t: TFunction, count: number) => t('general.points', { count });

// A pair of buttons above the board: each button's width from `sm` up, and
// the gap between them. The ⓘ beside the pair is placed from the two, so the
// pair itself stays centred over the board.
const PAIR_BUTTON_WIDTH = 230;
const PAIR_GAP = 12;
const INFO_BESIDE_LEFT = `calc(50% + ${PAIR_BUTTON_WIDTH + PAIR_GAP / 2 + 8}px)`;

// The game card's narrowest where the rules are always beside it: the pair of
// buttons with the ⓘ beside it, and the line under a practice result, with
// the card's padding. Wider screens give the card the rest.
const GAME_COLUMN_WIDTH = 620;
const COLUMN_GAP = 16;
// The rules' column: its narrowest, which is all it gets below `lg`, and its
// widest, beyond which lines get long to read.
const RULES_COLUMN_WIDTH = 330;
const RULES_COLUMN_MAX_WIDTH = 420;

/// The rules are in a dialog before the first game; after it, beside the board
/// where there is room, and behind a button where there is not.
/// The game's own `presentation` words its roles and the team's next step; the
/// wrapper decides where and when they show.
export function boardWrapper<G>(board: StrategyBoard<G>, description: StrategyDescription, presentation: GamePresentation<G>) {
  return (props: StrategyBoardProps<G>) => {
    const { G, ctx } = props;
    const moves = useMemo(() => asStrategyWrapperMoves(props.moves), [props.moves]);
    const msRemaining = useMsRemaining(G.end);
    const backToHome = useBackToHome();
    // A team that comes back to a match already over has seen its result: it
    // finds the board, and the result behind the ribbon's button.
    const team = useTeamState();
    const [resultClosed, setResultClosed] = useState(() => team?.strategyMatch.state === 'FINISHED');
    const isOffline = useClientRepo().version === "OFFLINE";
    const theme = useTheme();
    const { t } = useTranslation();
    const language = useUiLanguage();
    // Every game's rules end with what is the same in all of them, set apart.
    const rules = <>
      {inLanguage<ReactNode>(description, language)}
      <Box component="p" sx={{ fontStyle: 'italic', marginTop: '12px', marginBottom: 0 }}>{t('strategy.rulesCommon')}</Box>
    </>;
    // `noSsr` reads the width on the first render, so the rules do not show
    // in one place and then jump to the other.
    const wide = useMediaQuery(theme.breakpoints.up('md'), { noSsr: true });
    // From `lg` the rules are always beside the game card, the two as wide as
    // the bar above them, with nothing to open or close: there is room for
    // both. `lg` takes in a 16:9 laptop at the scaling Windows sets for it
    // (1920×1080 at 150% is 1280 wide). Between `md` and `lg` the rules open on
    // demand, and take a column from the card's side, rather than covering a
    // board the team may be playing on.
    const rulesBeside = useMediaQuery(theme.breakpoints.up('lg'), { noSsr: true });
    // Before the first game the rules open in a dialog of their own, which
    // only the team's word that it has read them closes. Once a game has been
    // chosen that has happened, so nothing needs to remember it across a
    // reload.
    const [rulesRead, setRulesRead] = useState(false);
    const [rulesOpen, setRulesOpen] = useState(false);
    const [giveUpOpen, setGiveUpOpen] = useState(false);
    const [endRoundOpen, setEndRoundOpen] = useState(false);
    const rulesColumns = rulesBeside ? `minmax(${GAME_COLUMN_WIDTH}px, 1fr) minmax(${RULES_COLUMN_WIDTH}px, ${RULES_COLUMN_MAX_WIDTH}px)`
      : wide && rulesOpen ? `minmax(0, 1fr) ${RULES_COLUMN_WIDTH}px`
      : null;
    // Where the rules are behind a button, it pulses once the first dialog
    // closes, so the team sees where they went.
    const [pointToRules, setPointToRules] = useState(false);
    const rulesButtonRef = useRef<HTMLButtonElement>(null);
    const firstRulesRef = useRef<HTMLDivElement>(null);
    // Where the rules are behind a button, the first dialog flies into it, so
    // the team sees where they went; then the button pulses. Where the rules
    // stay on screen, motion is turned down, or there is nothing to animate
    // with, it just closes.
    const closeFirstRules = () => {
      const done = () => { setRulesRead(true); setPointToRules(!rulesBeside); };
      const paper = firstRulesRef.current;
      const target = rulesButtonRef.current;
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (rulesBeside || !paper || !target || reduced || typeof paper.animate !== 'function') {
        done();
        return;
      }
      const from = paper.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      const scale = Math.max(to.width / from.width, 0.05);
      paper.animate(
        [{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0.4 }],
        { duration: 550, easing: 'cubic-bezier(0.55, 0, 0.75, 0.2)', fill: 'forwards' },
      ).finished.then(done, done);
    };

    // ctx.gameover is whatever the game passed to events.endGame(); this wrapper
    // only ever asks whether it is `true`.
    const finished = msRemaining < - 5000 || ctx.gameover === true;
    const stage = matchStage(G, ctx, finished);
    const teamToMove = 'teamToMove' in stage && stage.teamToMove;
    // boardgame.io takes back a move only within the turn it was made in, so
    // there is one to take back while the team's turn has moves in it: in a
    // game of one move a turn, never. The server refuses it past the time.
    const canUndo = stage.kind === 'play' && teamToMove && (ctx.numMoves ?? 0) > 0;
    // A game is under way once its role is being chosen, and still is while
    // the bot is stuck in it.
    const inGame = stage.kind === 'chooseRole' || stage.kind === 'play'
      || (stage.kind === 'stuck' && ctx.phase === PHASE.play);
    // Between games, the last game's mode (matchStage says why).
    const difficulty = G.difficulty ?? null;
    const rulesFirst = difficulty === null && !rulesRead && !finished;
    const startVaries = presentation.startVaries === true;

    const nextGame = (
      <>
        <PairButton variant="practice" enabled={teamToMove} onClick={() => moves.chooseNewGameType('test')}>
          {t('strategy.next.practice')}
        </PairButton>
        <PairButton variant="live" enabled={teamToMove} onClick={() => moves.chooseNewGameType('live')}>
          {t('strategy.next.live')}
        </PairButton>
      </>
    );

    // One status line, one row of buttons: what the team does next, and nothing
    // else, always in the same place above the board.
    let status: string;
    let tone: Tone = 'plain';
    let sub = '';
    let actions: ReactNode = null;
    // On wider screens, a fuller line in place of `sub`.
    let subWide: string | null = null;
    // A small action of its own after the line under the status.
    let subAction: ReactNode = null;
    // Giving up the game being played (#595), at the board's right edge.
    let giveUp: ReactNode = null;
    // Taking back the team's last move (#765), beside it.
    let undo: ReactNode = null;
    let intro: ReactNode = null;
    // A game's own role labels name the roles on the buttons and on the chip
    // alike. Without them the wrapper has a phrase for each: on the buttons
    // what the team says choosing, on the chip the role it chose.
    const labels = presentation.roleLabels?.map(label => inLanguage<string>(label, language) ?? '');
    const [first, second] = labels ?? [t('strategy.firstPlayer'), t('strategy.secondPlayer')];
    const [firstRole, secondRole] = labels ?? [t('strategy.role.first'), t('strategy.role.second')];
    // The explanation of practice against live sits next to the next-game
    // buttons when they are there, in the corner otherwise.
    let infoBeside = false;
    switch (stage.kind) {
      case 'ended':
        if (stage.by === 'liveWon') {
          status = t('strategy.result.liveWon');
          tone = 'won';
        } else if (stage.by === 'abandoned') {
          status = t('strategy.result.abandoned');
        } else {
          status = t('strategy.result.timeUp');
        }
        break;
      case 'stuck':
        status = t('strategy.status.botStuck');
        tone = 'lost';
        sub = t('strategy.status.botStuckNote');
        break;
      case 'intro':
        status = t('strategy.intro.title');
        intro = <Intro enabled={teamToMove} startVaries={startVaries} moves={moves} />;
        break;
      case 'nextGame':
        status = stage.teamToMove ? t('strategy.intro.title') : t('strategy.status.starting');
        actions = nextGame;
        infoBeside = true;
        break;
      case 'result': {
        const { practice, won } = stage;
        status = practice
          ? (won ? t('strategy.result.practiceWon') : t('strategy.result.practiceLost'))
          : (won ? t('strategy.result.liveWon') : t('strategy.result.liveLost'));
        tone = won ? 'won' : 'lost';
        // A first live win is half the task. A live loss is the one moment the
        // stake changes: fewer points, and the run starts over, so it is said
        // here as well as in the strip.
        sub = practice ? t('strategy.result.practiceNote')
          : won ? (G.winningStreak === 1 ? t('strategy.result.liveWonFirst') : '')
          : t('strategy.result.liveLostNext', { points: strategyPoints(G.numberOfLoss) });
        actions = nextGame;
        infoBeside = true;
        // Before the first live game the team is about to choose one, so how it
        // may differ from practice comes once more, in the line under the result:
        // after a win, that the practice computer may not have played its best;
        // after a loss that would read oddly, so only a varying start is worth
        // saying. Phones, and a card the open rules narrow, keep the short line,
        // as the longer one would wrap and move the board; the ⓘ says the rest.
        if (practice && G.numberOfTries === 0 && !(wide && !rulesBeside && rulesOpen)) {
          subWide = won
            ? (startVaries ? t('strategy.result.practiceNoteBotVaries') : t('strategy.result.practiceNoteBot'))
            : startVaries ? t('strategy.result.practiceNoteStart') : null;
        }
        break;
      }
      case 'chooseRole':
        status = t('strategy.status.role');
        sub = startVaries ? t('strategy.status.lookAtPosition') : '';
        // A practice opening the team does not want to play from need not be
        // played out to get another; a live game's opening is the one it gets.
        if (startVaries && difficulty === 'test') {
          subAction = (
            <Button size="small" disabled={!teamToMove} onClick={() => moves.newStartingPosition()}
              startIcon={<RefreshIcon fontSize="small" />}
              sx={{ textTransform: 'none', fontSize: '15px', lineHeight: '22px', paddingY: 0, marginLeft: '8px', verticalAlign: 'baseline' }}>
              {t('strategy.status.newStart')}
            </Button>
          );
        }
        actions = (
          <>
            <PairButton variant="role" enabled={teamToMove} onClick={() => moves.chooseRole(GUESSER_PLAYER)}>{first}</PairButton>
            <PairButton variant="role" enabled={teamToMove} onClick={() => moves.chooseRole(JUDGE_PLAYER)}>{second}</PairButton>
          </>
        );
        break;
      case 'play': {
        status = stage.teamToMove ? t('strategy.status.yourTurn') : t('strategy.status.botTurn');
        tone = stage.teamToMove ? 'plain' : 'wait';
        // The game's own word on the move, in the line kept for it under the
        // status, so the board above needs no lines of its own.
        const step = stage.teamToMove
          ? presentation.getPlayerStepDescription?.({ G, ctx }) ?? null
          : null;
        sub = step === null ? '' : inLanguage<string>(step, language) ?? '';
        if (canUndo) {
          undo = (
            <Button size="small" variant="outlined" color="inherit" onClick={() => props.undo()}
              startIcon={<UndoIcon fontSize="small" />} title={t('strategy.undo.hint')}
              sx={{ flexShrink: 0, textTransform: 'none', fontWeight: 600, borderRadius: '8px', borderColor: LINE, backgroundColor: '#fff' }}>
              {t('strategy.undo.button')}
            </Button>
          );
        }
        if (stage.teamToMove) {
          giveUp = (
            <Button size="small" variant="outlined" color="error" onClick={() => setGiveUpOpen(true)}
              startIcon={<FlagOutlinedIcon fontSize="small" />}
              sx={{ flexShrink: 0, textTransform: 'none', fontWeight: 600, borderRadius: '8px', backgroundColor: '#fff' }}>
              {t('strategy.giveUp.button')}
            </Button>
          );
        }
        break;
      }
    }
    const role = chosenRole(stage, G, [firstRole, secondRole]);
    // Only while there is a game of the team's to give up: the dialog closes
    // by itself if the bot's move or the clock ends it first.
    const giveUpDialog: ConfirmDialogInterface | null = giveUpOpen && giveUp !== null
      ? giveUpConfirmation(t, G, moves) : null;
    // Ending the whole round (#111) is asked for from the header's rounds
    // menu, on the team's turn while the match runs.
    const offerEndRound = useCallback(() => setEndRoundOpen(true), []);
    useOfferEndRound(teamToMove ? offerEndRound : null);
    const endRoundDialog: ConfirmDialogInterface | null = endRoundOpen && teamToMove
      ? endRoundConfirmation(t, G, moves, team?.competition?.relay === undefined ? 'none' : team.relayMatch.state) : null;
    // On a phone the two buttons fill the row, so the ⓘ stays in the corner.
    infoBeside = infoBeside && wide;

    const pulse = {
      '@keyframes pointToRules': {
        '0%': { boxShadow: `0 0 0 0 ${alpha(theme.palette.primary.main, 0.5)}` },
        '100%': { boxShadow: `0 0 0 14px ${alpha(theme.palette.primary.main, 0)}` },
      },
      ...(pointToRules && { animation: 'pointToRules 0.9s ease-out 2' }),
    };
    // The button's own pulse, not a press's ripple inside it, which ends too.
    const stopPulse = (event: AnimationEvent) => {
      if (event.target === event.currentTarget) setPointToRules(false);
    };
    // On a phone only its icon, so the name, the clock and it share a row.
    const rulesButton = wide
      ? <Button ref={rulesButtonRef} variant="outlined" color="inherit" size="small" onClick={() => setRulesOpen(!rulesOpen)}
        startIcon={<MenuBookOutlinedIcon />} aria-expanded={rulesOpen}
        onAnimationEnd={stopPulse}
        sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '8px', borderColor: LINE, backgroundColor: '#fff', ...pulse }}>
        {t('strategy.rules')}
      </Button>
      : <IconButton ref={rulesButtonRef} size="small" onClick={() => setRulesOpen(!rulesOpen)}
        aria-label={t('strategy.rules')} aria-expanded={rulesOpen} title={t('strategy.rules')}
        onAnimationEnd={stopPulse}
        sx={{ border: `1px solid ${LINE}`, borderRadius: '8px', backgroundColor: '#fff', color: 'text.primary', ...pulse }}>
        <MenuBookOutlinedIcon fontSize="small" />
      </IconButton>;

    return (
      <>
        <EndDialog open={finished && !resultClosed} onClose={() => setResultClosed(true)}>
          <StrategyEndTable allPoints={G.points} liveResults={G.liveResults} onViewBoard={() => setResultClosed(true)} />
        </EndDialog>
        <Stack sx={{
          padding: { xs: '10px', md: '16px 20px' },
          backgroundColor: alpha(theme.palette.background.paper, theme.palette.background.paperOpacity),
          borderRadius: "25px",
          gap: '14px',
        }}>
          {/* The screen's one bar of its own, the same in every state: the
              live games so far are the only place for the streak and the stake. */}
          <Stack sx={{
            flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between',
            gap: '8px 16px', padding: '8px 16px', backgroundColor: '#fff', border: `1px solid ${LINE}`, borderRadius: '14px',
          }}>
            <Box sx={{ fontSize: '18px', fontWeight: 700 }}>{t('strategy.name')}</Box>
            <Box sx={{ order: { xs: 2, md: 0 }, width: { xs: '100%', md: 'auto' } }}>
              <Series G={G} ended={finished} playing={difficulty === 'live' && inGame} />
            </Box>
            <Stack sx={{ flexDirection: 'row', alignItems: 'center', gap: { xs: '8px', md: '14px' } }}>
              <Stack sx={{ flexDirection: 'row', alignItems: 'center', gap: '6px', fontSize: '16px', fontWeight: 600 }}>
                <TimerOutlinedIcon fontSize="small" titleAccess={t('general.remainingTime')} sx={{ color: MUTED }} />
                {finished
                  ? ENDED_CLOCK
                  : <Countdown msRemaining={msRemaining} />}
                {isOffline && <OfflineClockNote />}
              </Stack>
              {/* There from the start, under the first dialog, so the dialog
                  has a place to fly into. */}
              {!rulesBeside && rulesButton}
            </Stack>
          </Stack>
          {/* Under the result dialog too, so closing it moves nothing. */}
          {finished && <EndedRibbon onResult={() => setResultClosed(false)} onHome={backToHome} />}
          <Box sx={{
            ...(rulesColumns !== null && { display: 'grid', gridTemplateColumns: rulesColumns, gap: `${COLUMN_GAP}px`, alignItems: 'start' }),
          }}>
            {/* A block around the card: the card's own auto margins would
                shrink it, as a grid item, to its content. */}
            <Box sx={{ minWidth: 0 }}>
              <GameArea mode={difficulty} liveNumber={G.numberOfTries} role={role}
                status={status} tone={tone} sub={sub} subWide={subWide} subAction={subAction} actions={actions} intro={intro} undo={undo} giveUp={giveUp}
                info={<InfoButton startVaries={startVaries} />} infoBeside={infoBeside}>
                <BoardArea state={boardState(stage)} onUndo={canUndo ? props.undo : null}>{board(props)}</BoardArea>
              </GameArea>
            </Box>
            {/* The board stays to read and play while the rules are open. */}
            {(rulesBeside || (wide && rulesOpen)) && <Stack component="aside" aria-label={t('strategy.rules')} sx={{
              minWidth: 0,
              backgroundColor: '#fff', border: `1px solid ${LINE}`, borderRadius: '16px', padding: '14px 18px', gap: '8px',
            }}>
              <Stack sx={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ fontSize: '18px', fontWeight: 700 }}>{t('strategy.rules')}</Box>
                {!rulesBeside && <IconButton aria-label={t('general.close')} onClick={() => setRulesOpen(false)}><CloseIcon /></IconButton>}
              </Stack>
              <Box sx={{ fontSize: '15px', lineHeight: 1.55 }}>{rules}</Box>
            </Stack>}
          </Box>
        </Stack>
        <ConfirmDialog confirmDialog={giveUpDialog} setConfirmDialog={(dialog) => setGiveUpOpen(dialog !== null)} />
        <ConfirmDialog confirmDialog={endRoundDialog} setConfirmDialog={(dialog) => setEndRoundOpen(dialog !== null)} />
        {/* No onClose: neither a click beside it nor Esc stands for having
            read the rules. Once the time is up there is nothing left to read
            them for, and the end dialog must not sit under it. Where it flies
            into the rules button, its own exit is instant: closing, it is
            already there. */}
        <Dialog open={rulesFirst} fullScreen={!wide} maxWidth="md" fullWidth
          transitionDuration={{ enter: 225, exit: rulesBeside ? 195 : 0 }} slotProps={{ paper: { ref: firstRulesRef } }}>
          <DialogTitle sx={{ fontWeight: 700 }}>{t('strategy.rulesFirst.title')}</DialogTitle>
          <DialogContent sx={{ fontSize: { xs: '16px', md: '18px' }, lineHeight: 1.6 }}>{rules}</DialogContent>
          <DialogActions sx={{ padding: '16px 24px' }}>
            <Button variant="contained" fullWidth onClick={closeFirstRules}
              sx={{ minHeight: '48px', fontSize: '16px', fontWeight: 600, textTransform: 'none', borderRadius: '10px' }}>
              {t('strategy.rulesFirst.button')}
            </Button>
          </DialogActions>
        </Dialog>
        {!wide && <Dialog open={rulesOpen} fullScreen onClose={() => setRulesOpen(false)}>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 700 }}>
            {t('strategy.rules')}
            <IconButton aria-label={t('general.close')} onClick={() => setRulesOpen(false)}><CloseIcon /></IconButton>
          </DialogTitle>
          <DialogContent sx={{ fontSize: '16px', lineHeight: 1.6 }}>{rules}</DialogContent>
          <DialogActions sx={{ padding: '16px 24px' }}>
            <Button variant="outlined" color="inherit" fullWidth onClick={() => setRulesOpen(false)}
              sx={{ minHeight: '48px', fontSize: '16px', fontWeight: 600, textTransform: 'none', borderRadius: '10px', borderColor: LINE }}>
              {t('general.close')}
            </Button>
          </DialogActions>
        </Dialog>}
      </>
    );
  };
};

/** Once the match is over: the board stays to look at, and from here the
 *  result opens again or the team goes home. */
function EndedRibbon(props: { onResult: () => void, onHome: () => void }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const button = { minHeight: '44px', fontSize: '14px', fontWeight: 600, textTransform: 'none', borderRadius: '8px', flex: { xs: 1, sm: 'none' } } as const;
  return (
    <Stack sx={{
      flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'stretch', sm: 'center' }, gap: '10px 14px',
      padding: '10px 12px 10px 16px', borderRadius: '14px',
      backgroundColor: alpha(theme.palette.primary.main, 0.08), border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
    }}>
      <Stack sx={{ flexDirection: 'row', alignItems: 'flex-start', gap: '10px', flex: 1, fontSize: '14px', lineHeight: 1.4 }}>
        <VisibilityOutlinedIcon sx={{ color: 'primary.dark', fontSize: '20px', flexShrink: 0 }} />
        <Box><b>{t('strategy.ended.title')}</b> {t('strategy.ended.text')}</Box>
      </Stack>
      <Stack sx={{ flexDirection: 'row', gap: '8px' }}>
        <Button variant="outlined" startIcon={<InsertChartOutlinedIcon />} onClick={props.onResult}
          sx={{ ...button, backgroundColor: '#fff' }}>
          {t('strategy.ended.result')}
        </Button>
        <Button variant="contained" disableElevation startIcon={<HomeOutlinedIcon />} onClick={props.onHome}
          sx={{ ...button, flex: { xs: 1.6, sm: 'none' } }}>
          {t('general.backHome')}
        </Button>
      </Stack>
    </Stack>
  );
}

/// How many games before the current run the strip shows.
const SHOWN_BEFORE_RUN = 2;

/** The live games so far, and what the current run of wins still needs and is worth. */
/// Each played game is a ✓, ✗ or –; the run that counts, the wins since the
/// last loss and the games it still needs, is grouped with its points. That
/// is the one place the streak and the stake are shown.
/// `playing` while a live game is under way: the first empty slot is that
/// game's, as `liveResults` gets a game only once it is over.
function Series(props: { G: GameStateMixin, ended: boolean, playing: boolean }) {
  const { t } = useTranslation();
  const { G } = props;
  const results = G.liveResults;
  const streak = Math.min(G.winningStreak, 2);
  // A match over without two wins in a row has no run left to finish: only
  // the games played show, with no empty slots and nothing at stake.
  const open = !props.ended || streak >= 2;
  const runStart = open ? Math.max(0, results.length - streak) : results.length;
  const hidden = Math.max(0, runStart - SHOWN_BEFORE_RUN);
  const points = streak >= 2 ? G.points : strategyPoints(G.numberOfLoss);
  // Green means scored, as on the results: a run's wins colour only once it
  // has the two, so no square turns back from green.
  const played = (result: LiveGameResult, i: number) => <SeriesCell key={i} kind={result} n={i + 1} scored={streak >= 2 && i >= runStart} />;
  return (
    <Stack role="group" aria-label={t('strategy.series.label')}
      sx={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
      <Box sx={{ fontSize: '13px', color: MUTED, marginRight: '6px' }}>{t('strategy.series.label')}</Box>
      {/* Only the latest games before the run: the earlier ones are behind a
          count, as the strip has a line to fit in. */}
      {hidden > 0 && <Box title={t('strategy.series.earlier', { count: hidden })} aria-label={t('strategy.series.earlier', { count: hidden })}
        role="img" sx={{ fontSize: '14px', fontWeight: 700, color: MUTED, padding: '0 4px' }}>…</Box>}
      {results.slice(hidden, runStart).map((result, i) => played(result, hidden + i))}
      {open && <LiveGameRun scored={streak >= 2} points={t('strategy.series.total', { points: pointsText(t, points) })}>
        {results.slice(runStart).map((result, i) => played(result, runStart + i))}
        {Array.from({ length: 2 - streak }, (_, k) =>
          <SeriesCell key={`next${k}`} kind="next" n={results.length + k + 1} current={props.playing && k === 0} />)}
      </LiveGameRun>}
      {/* The cells and the grouped run read only once explained. */}
      <Tooltip title={<Box sx={{ fontSize: '14px', lineHeight: 1.45, padding: '4px' }}>{t('strategy.series.help')}</Box>}
        enterTouchDelay={0} leaveTouchDelay={10000} arrow>
        <IconButton size="small" aria-label={t('strategy.series.helpLabel')} sx={{ color: MUTED }}>
          <InfoOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}

/// `scored` for the two wins that earned the points, the only games coloured.
function SeriesCell(props: { kind: LiveGameResult | 'next', n: number, scored?: boolean, current?: boolean }) {
  const { t } = useTranslation();
  const { kind, n } = props;
  const label = kind === 'won' ? t('strategy.series.won', { n })
    : kind === 'lost' ? t('strategy.series.lost', { n })
    : props.current ? t('strategy.series.current', { n })
    : t('strategy.series.next', { n });
  return <LiveGameCell kind={kind} n={n} label={label} scored={props.scored} current={props.current} />;
}

/// The one place that changes: a mode line, the status, a line under it, a row
/// of buttons, and the board. The rows keep their height when empty, so the
/// board does not move from one state to the next.
function GameArea(props: {
  mode: Difficulty | null, liveNumber: number, role: string | null, status: string, tone: Tone, sub: string,
  subWide: string | null, subAction: ReactNode, actions: ReactNode, intro: ReactNode, undo: ReactNode, giveUp: ReactNode, info: ReactNode,
  infoBeside: boolean, children: ReactNode,
}) {
  const { t } = useTranslation();
  const { mode, tone } = props;
  const toneColour = tone === 'wait' ? MUTED : tone === 'won' ? WIN : tone === 'lost' ? LOSS : 'text.primary';
  return (
    <Stack data-testid="gameArea" data-mode={mode ?? 'none'} sx={{
      minWidth: 0, maxWidth: '900px', marginX: 'auto',
      backgroundColor: '#fff', border: `1px solid ${LINE}`, borderRadius: '16px',
      borderTop: mode === 'live' ? `4px solid ${LIVE}` : mode === 'test' ? `4px dashed ${PRACTICE_BORDER}` : `4px solid ${LINE}`,
      padding: { xs: '10px 14px 16px', md: '12px 20px 18px' }, gap: '6px',
    }}>
      {/* Before the first game the choice itself says it all: no mode yet,
          and the explanation is under each button. */}
      {props.intro === null &&
        // A fixed height, not a minimum: the ⓘ is taller than the mode line and
        // is in this row only in some states, so the board would move with it.
        <Stack sx={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: '28px' }}>
          <ModeLine mode={mode} liveNumber={props.liveNumber} />
          {!props.infoBeside && props.info}
        </Stack>}
      {/* The same element for the whole match: a screen reader announces a
          change inside a live region, but often not one inserted filled. */}
      <Box role="status" sx={{
        minHeight: { xs: '44px', md: '48px' }, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px',
        fontSize: { xs: '24px', md: '28px' }, fontWeight: 700, textAlign: 'center', color: toneColour,
      }}>
        {tone === 'wait' && <BotThinking />}
        {props.status}
      </Box>
      {props.intro ?? <>
        {/* One line of text is as tall as the empty line, so the board stays
            put; only a line that wraps on a phone moves it. */}
        <Box sx={{ minHeight: '22px', lineHeight: '22px', textAlign: 'center', fontSize: '15px', color: MUTED }}>
          {props.subWide === null ? props.sub : <>
            <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>{props.sub}</Box>
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{props.subWide}</Box>
          </>}
          {props.subAction}
        </Box>
        <Stack sx={{ position: 'relative', minHeight: '52px', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
          {/* Stretched, so a pair whose one label wraps keeps one height. */}
          <Stack sx={{ flexDirection: 'row', alignItems: 'stretch', justifyContent: 'center', gap: `${PAIR_GAP}px`, width: '100%' }}>{props.actions}</Stack>
          {/* During play the row is free: the role the team chose sits on the
              board's left edge, as its caption, for a team that looks at the
              board and wonders which side is theirs. Muted: a reminder, not
              something to look at. Giving up the game is on the right edge,
              away from the board's own controls. */}
          {(props.role !== null || props.giveUp !== null) && <Box sx={{
            position: 'absolute', inset: 0, marginX: 'auto', maxWidth: BOARD_MAX_WIDTH,
            display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '8px', paddingBottom: '6px',
          }}>
            {props.role !== null ? <Box component="span" sx={{
              padding: '0 9px', borderRadius: '999px', whiteSpace: 'nowrap', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis',
              border: `1px solid ${LINE}`, color: MUTED, fontSize: '13px', fontWeight: 500,
            }}>
              {t('strategy.role.you')} <span>{props.role}</span>
            </Box> : <span/>}
            <Stack sx={{ flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
              {props.undo}
              {props.giveUp}
            </Stack>
          </Box>}
          {props.infoBeside && <Box sx={{ position: 'absolute', left: INFO_BESIDE_LEFT }}>{props.info}</Box>}
        </Stack>
        {props.children}
      </>}
    </Stack>
  );
}

function ModeLine(props: { mode: Difficulty | null, liveNumber: number }) {
  const { t } = useTranslation();
  const { mode } = props;
  if (mode === null) return null;
  const live = mode === 'live';
  return (
    <Stack sx={{ flexDirection: 'row', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap', fontSize: '14px', fontWeight: 700, color: live ? LIVE : PRACTICE }}>
      <Box aria-hidden sx={{
        width: '10px', height: '10px', borderRadius: '50%', boxSizing: 'border-box',
        ...(live ? { backgroundColor: LIVE } : { border: `2px solid ${PRACTICE}` }),
      }} />
      {live ? t('strategy.mode.live', { n: props.liveNumber }) : t('strategy.mode.practice')}
    </Stack>
  );
}

/// What giving up the game being played costs: in a live game, a loss, and
/// fewer points for the next two wins in a row.
function giveUpConfirmation(t: TFunction, G: GameStateMixin, moves: StrategyWrapperMoves): ConfirmDialogInterface {
  const live = G.difficulty === 'live';
  const now = strategyPoints(G.numberOfLoss);
  const after = strategyPoints(G.numberOfLoss + 1);
  return {
    title: live ? t('strategy.giveUp.titleLive') : t('strategy.giveUp.titlePractice'),
    facts: live ? [
      { label: t('strategy.giveUp.thisGame'), value: t('strategy.giveUp.countsAsLoss') },
      // At the scale's floor a loss costs no points, and saying so would read oddly.
      { label: t('strategy.giveUp.twoWins'), value: now === after ? pointsText(t, now)
        : t('strategy.giveUp.pointsDrop', { from: pointsText(t, now), to: pointsText(t, after) }) },
    ] : undefined,
    description: live ? t('strategy.giveUp.after') : `${t('strategy.result.practiceNote')} ${t('strategy.giveUp.after')}`,
    confirmLabel: t('strategy.giveUp.button'),
    danger: true,
    confirm: async () => moves.giveUp(),
    labels: {
      heading: t('general.confirmNeeded'),
      cancel: t('strategy.giveUp.cancel'),
      typeWord: words => words,
    },
  };
}

/// What ending the strategy round now costs: the points the current run could
/// still earn, as the match has none yet. `relay` is the relay's state, or
/// `none` in a competition without one: the round after this, if any.
function endRoundConfirmation(t: TFunction, G: GameStateMixin, moves: StrategyWrapperMoves, relay: MatchStatus['state'] | 'none'): ConfirmDialogInterface {
  const next = relay === 'NOT STARTED' ? t('strategy.endRound.relayLeft')
    : relay === 'FINISHED' ? t('strategy.endRound.lastRound')
    : null;
  return {
    title: relay === 'NOT STARTED' ? t('strategy.endRound.titleRelayLeft') : t('strategy.endRound.title'),
    facts: [
      { label: t('strategy.endRound.keepPlaying'), value: t('strategy.endRound.twoWins', { points: pointsText(t, strategyPoints(G.numberOfLoss)) }) },
      { label: t('strategy.endRound.endNow'), value: pointsText(t, 0) },
    ],
    description: next === null ? t('strategy.endRound.noReturn') : `${next} ${t('strategy.endRound.noReturn')}`,
    confirmLabel: t('strategy.endRound.confirm'),
    danger: true,
    requiredWords: [t('strategy.endRound.word')],
    confirm: async () => moves.abandonMatch(),
    labels: {
      heading: t('general.confirmNeeded'),
      cancel: t('strategy.endRound.cancel'),
      typeWord: words => t('strategy.endRound.typeWord', { words }),
    },
  };
}

/// The bot pauses on purpose before each move (400 ms, botwrapper.ts in the
/// game package), and "A gép lép…" already says it is its turn. The spinner
/// is for a server slow to answer, so it waits well past that pause: shown any
/// sooner, it would flash briefly on every one of the bot's moves.
const BOT_SLOW_MS = 1500;

function BotThinking() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), BOT_SLOW_MS);
    return () => clearTimeout(timer);
  }, []);
  return <Box sx={{ width: '22px', height: '22px', display: 'flex' }}>
    {slow && <CircularProgress data-testid="botThinking" size={22} thickness={5} color="inherit" />}
  </Box>;
}

/// Two buttons side by side share one width, whatever their labels, so a
/// longer label does not make one look like the main choice.
function PairButton(props: { variant: 'role' | 'practice' | 'live', enabled: boolean, onClick: () => void, children: ReactNode }) {
  const { variant } = props;
  return (
    <Button
      variant={variant === 'practice' ? 'outlined' : 'contained'}
      disabled={!props.enabled}
      onClick={props.onClick}
      sx={{
        width: { xs: `calc(50% - ${PAIR_GAP / 2}px)`, sm: `${PAIR_BUTTON_WIDTH}px` }, minHeight: '44px', fontSize: '16px', fontWeight: 600,
        textTransform: 'none', borderRadius: '10px',
        ...(variant === 'live' && { backgroundColor: LIVE, '&:hover': { backgroundColor: LIVE_DARK } }),
        ...(variant === 'practice' && { borderWidth: '2px', borderColor: '#8c959f', color: 'text.primary', '&:hover': { borderWidth: '2px' } }),
      }}>
      {props.children}
    </Button>
  );
}

/// Before the first game: the two kinds, each explained once under its button.
function Intro(props: { enabled: boolean, startVaries: boolean, moves: StrategyWrapperMoves }) {
  const { t } = useTranslation();
  const { enabled, startVaries, moves } = props;
  const buttonSx = { minHeight: '48px', fontSize: '16px', fontWeight: 600, textTransform: 'none', borderRadius: '10px' } as const;
  const textSx = { fontSize: '14px', lineHeight: 1.45, color: MUTED } as const;
  return (
    <>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: { xs: '18px', sm: '24px' }, marginTop: '10px' }}>
        <Stack sx={{ gap: '10px' }}>
          <Button variant="outlined" fullWidth disabled={!enabled} onClick={() => moves.chooseNewGameType('test')}
            sx={{ ...buttonSx, borderWidth: '2px', borderColor: '#8c959f', color: 'text.primary', '&:hover': { borderWidth: '2px' } }}>
            {t('strategy.intro.practice')}
          </Button>
          <Box sx={textSx}>{startVaries ? t('strategy.intro.practiceTextVaries') : t('strategy.intro.practiceText')}</Box>
        </Stack>
        <Stack sx={{ gap: '10px' }}>
          <Button variant="contained" fullWidth disabled={!enabled} onClick={() => moves.chooseNewGameType('live')}
            sx={{ ...buttonSx, backgroundColor: LIVE, '&:hover': { backgroundColor: LIVE_DARK } }}>
            {t('strategy.intro.live')}
          </Button>
          <Box sx={textSx}>
            {t('strategy.intro.liveText', { first: STRATEGY_POINTS_BY_LOSSES[0], rest: STRATEGY_POINTS_BY_LOSSES.slice(1).join(', ') })}
          </Box>
        </Stack>
      </Box>
    </>
  );
}

/// Practice against live, behind an ⓘ: the explanation the first choice gave.
function InfoButton(props: { startVaries: boolean }) {
  const { t } = useTranslation();
  const title = (
    <Stack sx={{ gap: '6px', fontSize: '14px', lineHeight: 1.45, padding: '4px' }}>
      <span><b>{t('strategy.info.liveLabel')}</b> {t('strategy.info.liveText')}</span>
      <span><b>{t('strategy.info.practiceLabel')}</b> {props.startVaries ? t('strategy.info.practiceTextVaries') : t('strategy.info.practiceText')}</span>
      <span>{t('strategy.info.giveUp')}</span>
    </Stack>
  );
  return (
    <Tooltip title={title} enterTouchDelay={0} leaveTouchDelay={10000} arrow>
      <IconButton size="small" aria-label={t('strategy.info.label')} sx={{ color: MUTED }}>
        <InfoOutlinedIcon />
      </IconButton>
    </Tooltip>
  );
}

function swallowClick(event: MouseEvent) {
  event.stopPropagation();
  event.preventDefault();
}

// On a laptop the window, not the column, is what runs short: what is above
// the board and below it takes about 380px, so a board that scales with its
// width, as a square grid does, is narrowed to fit.
const BOARD_MAX_WIDTH = 'max(240px, min(440px, calc(100dvh - 380px)))';

/// The game's own board, faded, locked or live as `BoardState` says. Out of
/// `live` no move reaches the server to be refused: the disabled fieldset
/// disables every control inside, focus and keys included, and announces it,
/// and the click capture covers what a board makes clickable without being a
/// control. Not `inert`: that would also hide the position from a screen
/// reader, and the team is to read it before choosing a role.
/// `onUndo` is there while the team has a move to take back: Backspace on the
/// board takes it back, for a team playing from the keyboard (#709).
function BoardArea(props: { state: BoardState, onUndo: (() => void) | null, children: ReactNode }) {
  const { state, onUndo } = props;
  const undoOnBackspace = (event: KeyboardEvent) => {
    if (event.key !== 'Backspace' || onUndo === null || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    onUndo();
  };
  return (
    <Box
      component="fieldset"
      data-testid="strategyBoard"
      data-state={state}
      disabled={state !== 'live'}
      onClickCapture={state === 'live' ? undefined : swallowClick}
      onKeyDown={undoOnBackspace}
      sx={{
        // A fieldset's own border, margin, padding and min-content width reset.
        border: 0, margin: 0, padding: 0, minWidth: 0,
        display: 'flex', justifyContent: 'center',
        '& > *': { width: '100%', maxWidth: BOARD_MAX_WIDTH },
        // A team playing from the keyboard (#709) must see where it is: MUI's
        // own focus ripple is too faint on a board's cell.
        '& .Mui-focusVisible': { outline: '3px solid', outlineColor: 'primary.main', outlineOffset: '2px' },
        ...(state !== 'live' && { '& *': { cursor: 'default' } }),
        ...(state === 'empty' && { opacity: 0.4, filter: 'grayscale(1)' }),
        transition: 'opacity 0.3s',
      }}>
      {props.children}
    </Box>
  );
}
