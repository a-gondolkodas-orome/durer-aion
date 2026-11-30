// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import type { Ctx } from 'boardgame.io';
import { GUESSER_PLAYER, JUDGE_PLAYER, MyGameState } from 'game';
import { ClientRepoProvider } from '../../client-repo-context';
import { MockClientRepository } from '../../mock-client-repository';
import type { ClientRepository } from '../../api-repository-interface';
import { InProgressRelay } from './InProgressRelay';

const i18n = vi.hoisted(() => ({ language: 'hu' }));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n }),
  Trans: (props: { i18nKey: string }) => props.i18nKey,
}));

afterEach(() => {
  vi.restoreAllMocks();
  i18n.language = 'hu';
});

// Five seconds past the end opens the end dialog; the game ends a relay only
// on a move, so one left to run out has not ended.
const G: MyGameState = {
  currentProblem: 1,
  problemText: 'second problem',
  answer: null,
  points: 3,
  correctnessPreviousAnswer: true,
  previousAnswers: [[{ answer: 9, date: '2026-10-10T10:02:00Z' }], []],
  previousPoints: [3],
  currentProblemAvailablePoints: 4,
  maxPointsList: [3, 4],
  numberOfTry: 1,
  start: '2026-10-10T10:00:00Z',
  end: '2026-10-10T11:00:00Z',
  imageUrl: '',
};

// Relay practice's board: its way out logs out to the round selector, where
// the dry run's goes home to the Chooser.
async function renderBoard(ctx: Partial<Ctx>, state: MyGameState = G) {
  return (await renderBoardWith(ctx, state)).keepRelayEnd;
}

async function renderBoardMoves(ctx: Partial<Ctx>, state: MyGameState = G) {
  return (await renderBoardWith(ctx, state)).moves;
}

async function renderBoardWith(ctx: Partial<Ctx>, state: MyGameState) {
  const repo: ClientRepository = new MockClientRepository();
  // A team in the middle of a relay match.
  await repo.joinWithCode('2');
  // Only the local apps' repositories keep an end report; the mock has none.
  const keepRelayEnd = vi.fn();
  repo.keepRelayEnd = keepRelayEnd;
  const moves = { startGame: vi.fn(), submitAnswer: vi.fn() };
  const props = { G: state, ctx: { currentPlayer: GUESSER_PLAYER, ...ctx }, moves } as unknown as Parameters<typeof InProgressRelay>[0];
  render(<ClientRepoProvider value={repo}><InProgressRelay {...props} selectRoundOnEnd/></ClientRepoProvider>);
  return { keepRelayEnd, moves };
}

// Regression: a relay left to run out never ended, so no end report stored its
// score, and whichever way the team left the dialog, it went home with 0.
test('a relay whose time ran out hands its end report over once, however the dialog is left', async () => {
  const keepRelayEnd = await renderBoard({});

  expect(keepRelayEnd).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ component: 'relay', phase: 'end', G }));

  await act(async () => {
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'relay.endTable.selectOtherRound' }));
  });

  expect(keepRelayEnd).toHaveBeenCalledOnce();
});

test('a relay the game ended reported its end itself', async () => {
  const keepRelayEnd = await renderBoard({ gameover: true });

  expect(screen.getByRole('dialog')).toBeInTheDocument();
  expect(keepRelayEnd).not.toHaveBeenCalled();
});

// Both clocks, the phone's above the task and the one beside the form, read
// the end as 00:00:00: past the countdown's grace it would show XX:XX:XX.
test('a relay whose time ran out reads 00:00:00 on its clocks', async () => {
  await renderBoard({});

  expect(screen.getAllByText('00:00:00')).toHaveLength(2);
  expect(screen.queryByText('XX:XX:XX')).not.toBeInTheDocument();
});

// Regression (#741): the clock synced only on the team's own turn, so a board
// loaded while the judge ruled ran on the time the last load had read.
test('a board loaded while the judge rules shows the time left, and asks the match for nothing', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  try {
    const state = { ...G, answer: 12, end: new Date(Date.now() + 30 * 60 * 1000).toISOString() };
    const moves = await renderBoardMoves({ currentPlayer: JUDGE_PLAYER }, state);

    expect(screen.getAllByText('00:30:00')).toHaveLength(2);
    expect(moves.startGame).not.toHaveBeenCalled();
    expect(moves.submitAnswer).not.toHaveBeenCalled();
  } finally {
    vi.useRealTimers();
  }
});

// A team can switch language mid-match, so the state holds every language the
// problem has, and the board picks the page's, field by field.
test('the board shows the problem in the page language, and an image from another one', async () => {
  i18n.language = 'en';
  const state = {
    ...G,
    end: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    problemText: { hu: 'második feladat', en: 'second problem' },
    imageUrl: { hu: 'https://example.com/abra.png' },
  };
  await renderBoard({}, state);

  expect(document.body).toHaveTextContent('second problem');
  expect(document.body).not.toHaveTextContent('második feladat');
  expect(screen.getByRole('img', { name: 'relay.taskImage' })).toHaveAttribute('src', 'https://example.com/abra.png');
});
