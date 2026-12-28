import type { MatchStatus } from 'schemas';
import type { MatchStateDto, TeamModelDto } from '../dto/TeamStateDto';
import { teamResult } from './team-results';

const notStarted: MatchStatus = { state: 'NOT STARTED' };
const times = { startAt: new Date(0), endAt: new Date(1) };
const team = (relayMatch: MatchStatus, strategyMatch: MatchStatus = notStarted): TeamModelDto =>
  ({ teamName: 'Alpha', joinCode: '111', credentials: '', pageState: 'HOME', relayMatch, strategyMatch });
const finishedRelay = (problems: [points: number, tries: number][]): MatchStatus => ({
  state: 'FINISHED', matchID: 'r', ...times, score: problems.reduce((sum, [points]) => sum + points, 0),
  relayResults: problems.map(([points, tries]) => ({ maxPoints: 3, points, trySeconds: Array<number>(tries).fill(1) })),
});
const noFetch = vi.fn<(id: string) => Promise<MatchStateDto>>();

// The blanks are what tells a problem never finished from one failed, as in
// the live state's own `previousPoints`, which admin.py writes.
it.each<[string, [number, number][], number[]]>([
  ['a problem never reached', [[3, 1], [0, 3], [0, 0]], [3, 0]],
  ['a last one left after a wrong try', [[3, 1], [0, 1], [0, 0]], [3]],
  ['a relay played through', [[0, 3], [2, 2]], [0, 2]],
  ['no answer at all', [[0, 0], [0, 0]], []],
])('gives points only to the problems done with: %s', async (_, problems, problemPoints) => {
  expect((await teamResult(team(finishedRelay(problems)), noFetch)).relay?.problemPoints).toEqual(problemPoints);
  expect(noFetch).not.toHaveBeenCalled();
});

it('reads a running match from its state, and leaves out one not started', async () => {
  const getMatchState = vi.fn((_id: string) => Promise.resolve({ G: { points: 5, previousPoints: [3, 2] } } as unknown as MatchStateDto));

  expect(await teamResult(team({ state: 'IN PROGRESS', matchID: 'r', ...times }), getMatchState))
    .toEqual({ teamName: 'Alpha', joinCode: '111', relay: { points: 5, problemPoints: [3, 2] }, strategy: undefined });
  expect(getMatchState.mock.calls).toEqual([['r']]);
});
