// cspell:ignore relaystart relayend strategystart strategyend stratstep
import { Client } from 'boardgame.io/client';
import { gameWrapper, recordWinner, RelayWrapper, type GameType, type PlayerIDType } from 'game';
import { relayStrategy } from 'game/relay-judge';
import type { CompetitionConfig } from 'schemas';
import { resultsTable } from './results.ts';
import { judgeAnswers, pointsOfResults, readUpload, scoreRelay, scoreStrategy, type Upload } from './scoring.ts';

const START = Date.parse('2026-11-20T15:00:00Z');
const MINUTE = 60_000;
const problems = [{ problemText: 'a', answer: 1, points: 3 }, { problemText: 'b', answer: 2, points: 4 }, { problemText: 'c', answer: 3, points: 5 }];

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(START);
});
afterEach(() => {
  vi.useRealTimers();
});

/** A file sent now, named as sendData.ts names one and keyed as the upload function keys it. */
function sent(kind: string, content: unknown, delayMs = 100): Upload {
  const sentAt = new Date().toISOString().replace(/[^A-Za-z0-9]+/g, '').slice(0, -1);
  const receivedAt = new Date(Date.now() + delayMs).toISOString().replace(/:/g, '');
  const upload = readUpload(`${receivedAt}_123456_${kind}_${sentAt}`, content === undefined ? '' : JSON.stringify(content));
  if (upload === null) throw new Error(`not read: ${kind}`);
  return upload;
}

/** A relay played on the game itself, a minute an answer: what the page uploads, and the score the match ends with. */
function playRelay(answers: number[], { goHome = true, delayMs = 100 } = {}) {
  const uploads = [sent('relaystart', undefined)];
  const client = Client({
    game: RelayWrapper(({ phase, G, ctx }) => {
      if (phase === 'step') uploads.push(sent(`relay_${G.currentProblem}_${G.answer}`, { G, ctx }, delayMs));
    }),
    numPlayers: 2,
  });
  const play = (playerID: string, move: string, args: unknown[]) => {
    client.updatePlayerID(playerID);
    client.moves[move](...args);
  };
  const judge = () => {
    const state = client.getState();
    if (state === null || state.ctx.gameover !== undefined || state.ctx.currentPlayer !== '1') return;
    const [args, move] = relayStrategy(problems)(state, '1');
    play('1', move, args);
  };
  play('0', 'startGame', []);
  judge();
  for (const answer of answers) {
    vi.advanceTimersByTime(MINUTE);
    play('0', 'submitAnswer', [answer]);
    judge();
  }
  const G = client.getState()?.G;
  if (G === undefined) throw new Error('no match');
  if (goHome) uploads.push(sent(`relayend_${G.points}`, { G: { points: G.points } }));
  return { uploads, G };
}

const strategyGame: GameType<object> & { name: string } = {
  name: 'test',
  setup: () => ({}),
  possibleMoves: () => [],
  moves: {
    end: ({ G, events }, winner: PlayerIDType) => {
      if (recordWinner(G, winner)) events.endGame();
      else events.endTurn();
    },
  },
};

/** A strategy match of these live games, played on the wrapper itself. */
function playStrategy(winners: string[]) {
  const uploads = [sent('strategystart', undefined)];
  const client = Client({
    game: gameWrapper(strategyGame, ({ phase, G, ctx }) => {
      uploads.push(sent(phase === 'step' ? 'stratstep' : `strategyend_${G.points}`, { G, ctx }));
    }),
    numPlayers: 2,
  });
  const play = (playerID: string, move: string, arg: unknown) => {
    client.updatePlayerID(playerID);
    client.moves[move](arg);
  };
  for (const winner of winners) {
    vi.advanceTimersByTime(MINUTE);
    play('0', 'chooseNewGameType', 'live');
    play('1', 'setStartingPosition', {});
    play('0', 'chooseRole', '0');
    play('0', 'end', winner);
  }
  const G = client.getState()?.G;
  if (G === undefined) throw new Error('no match');
  return { uploads, G };
}

describe('scoreRelay', () => {
  it.each([
    ['right at once, on a second try, and never', [1, 9, 2, 9, 9, 9]],
    ['left in the middle of a problem', [1, 9]],
    ['every problem right', [1, 2, 3]],
    ['nothing right', [9, 9, 9, 9]],
  ])('gives what the match ended with: %s', (_, answers) => {
    const { uploads, G } = playRelay(answers);

    expect(scoreRelay(uploads, problems, 60)).toEqual({ points: G.points, problemPoints: G.previousPoints, warnings: [] });
  });

  // The file of an answer is written before the judge rules on it, and a page
  // closed at once sends nothing after it.
  it('judges the last answer itself', () => {
    const { uploads } = playRelay([1, 2], { goHome: false });

    expect(scoreRelay(uploads, problems, 60)).toMatchObject({ points: 7, problemPoints: [3, 4] });
  });

  it('leaves out an answer given after the time, as the match does', () => {
    const { uploads, G } = playRelay([1]);
    vi.setSystemTime(Date.parse(G.end) + 11_000);

    expect(scoreRelay([...uploads, sent('relay_1_2', { G: { ...G, answer: 2 } })], problems, 60)).toMatchObject({ points: 3 });
  });

  it('is 0 for a match started and never answered, and nothing for one never started', () => {
    expect(scoreRelay(playRelay([]).uploads, problems, 60)).toEqual({ points: 0, problemPoints: [], warnings: [] });
    expect(scoreRelay([sent('login', undefined)], problems, 60)).toBeUndefined();
  });

  it('counts the first match of a team that played two, and leaves it to the organisers', () => {
    const first = playRelay([1]);
    vi.advanceTimersByTime(MINUTE);
    const second = playRelay([1, 2, 3]);

    const score = scoreRelay([...first.uploads, ...second.uploads], problems, 60);

    expect(score).toMatchObject({ points: 3, problemPoints: [3], warnings: [] });
    expect(score?.evaluate).toMatch(/2 mérkőzést.*16:00 – .*16:01: 3 pont \[3\];.*16:02 – .*16:05: 12 pont \[3, 4, 5\]$/);
  });

  it('leaves out a match started outside the login window, and still lists it', () => {
    const first = playRelay([1]);
    vi.advanceTimersByTime(MINUTE);
    const second = playRelay([1, 2, 3]);
    const window = { opensAt: '2026-11-20T15:00:00Z', closesAt: '2026-11-20T15:01:30Z' };

    expect(scoreRelay([...first.uploads, ...second.uploads], problems, 60, [window])?.evaluate).toMatch(/12 pont \[3, 4, 5\] \(a belépési időn kívül/);
    const opensLater = { opensAt: '2026-11-20T15:01:30Z' };
    expect(scoreRelay([...first.uploads, ...second.uploads], problems, 60, [opensLater])?.points).toBe(12);

    expect(scoreRelay(second.uploads, problems, 60, [window])).toMatchObject({ points: 0, problemPoints: [], warnings: [expect.stringContaining('12 pont')] });
  });

  const round = { opensAt: '2026-11-20T14:00:00Z', closesAt: '2026-11-20T15:30:00Z' };

  it('counts a match started in time whose files arrived after the window, and says so', () => {
    const late = (uploads: Upload[]) => uploads.map(upload => ({ ...upload, receivedAt: Date.parse('2026-11-20T15:33:00Z') }));

    expect(scoreRelay(late(playRelay([1, 2]).uploads), problems, 60, [round]))
      .toMatchObject({ points: 7, warnings: [expect.stringMatching(/16:33-kor érkezett meg.*16:00-kor kezdte, így számít/)] });
    expect(scoreStrategy(late(playStrategy(['0', '0']).uploads), 30, [round]))
      .toMatchObject({ points: 12, warnings: [expect.stringContaining('így számít')] });
  });

  it('counts a match of the round for a team let in again after it', () => {
    const own = { opensAt: '2026-11-23T08:00:00Z', closesAt: '2026-11-23T20:00:00Z' };

    expect(scoreRelay(playRelay([1, 2]).uploads, problems, 60, [own, round]))
      .toMatchObject({ points: 7, warnings: [expect.stringContaining('a forduló idejében')] });
  });

  it('says when an answer arrived long after the time by the server\'s clock', () => {
    const { uploads } = playRelay([1, 2], { delayMs: 65 * MINUTE });

    expect(scoreRelay(uploads, problems, 60)).toMatchObject({ points: 7, warnings: [expect.stringContaining('7 perccel')] });
  });

  it('says when the page showed another score', () => {
    const { uploads } = playRelay([1, 2], { goHome: false });

    expect(scoreRelay([...uploads, sent('relayend_12', { G: { points: 12 } })], problems, 60)?.warnings)
      .toEqual([expect.stringMatching(/12 pontot.*7 pontot/)]);
  });
});

describe('scoreStrategy', () => {
  it.each([[['0', '0']], [['1', '0', '1', '0', '0']], [['0', '1', '0']], [['1']]])('gives what the match ended with: %j', winners => {
    const { uploads, G } = playStrategy(winners);

    expect(scoreStrategy(uploads, 30)).toEqual({ points: G.points, warnings: [] });
  });

  it('is 0 for a match started and never played', () => {
    expect(scoreStrategy([sent('strategystart', undefined)], 30)).toEqual({ points: 0, warnings: [] });
  });
});

it('takes no content that is not the page\'s for a score', () => {
  const junk = [null, 5, { G: null }, { G: { start: 'x', previousAnswers: 5 } }, { G: { start: 'x', liveResults: 'won' } }];
  const uploads = ['relay_0_1', 'relayend_9', 'stratstep'].flatMap(kind => junk.map(content => sent(kind, content)));

  expect(scoreRelay(uploads, problems, 60)?.points).toBe(0);
  expect(scoreStrategy(uploads, 30)?.points).toBe(0);
  expect(readUpload('notes.txt', '')).toBeNull();
});

it('stops judging and counting where the match would have ended', () => {
  expect(judgeAnswers(problems, [1, 2, 3, 1, 1])).toEqual([3, 4, 5]);
  expect(pointsOfResults(['won', 'won', 'lost', 'won', 'won'])).toBe(12);
});

it('writes admin.py\'s columns, a dash for a match not started', () => {
  const competition = { id: 'c', metadata: { kind: 'competition', edition: 20, round: 'online', category: 'C' } } as CompetitionConfig;

  expect(resultsTable(competition, [
    { teamName: 'Zoli', joinCode: '2', relay: { points: 3, problemPoints: [3, 0], warnings: [] } },
    { teamName: 'Ábel', joinCode: '1', strategy: { points: 9, warnings: [] } },
  ])).toBe([
    'login\tteam\tcompetition\tcategory\tstrategy\trelay\trelay_1\trelay_2',
    '1\tÁbel\t20 online C\tC\t9\t-\t\t',
    '2\tZoli\t20 online C\tC\t-\t3\t3\t0',
    '',
  ].join('\n'));
});
