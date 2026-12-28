import { RELAY_MAX_TRIES } from 'game';
import type { MatchStatus, RelayProblemResult, TeamResult } from 'schemas';
import type { MatchStateDto, TeamModelDto } from '../dto/TeamStateDto';

export const isRunning = (match: MatchStatus) => match.state === 'IN PROGRESS';
export const hasStarted = (team: TeamModelDto) =>
  [team.relayMatch, team.strategyMatch].some(match => match.state !== 'NOT STARTED');

/** The points of the problems the team was done with, as the match's own
 * `previousPoints` has them: a problem never reached, or left after a wrong try
 * with more to go, has none, while the status gives it 0. */
function problemPointsOf(results: readonly RelayProblemResult[]): number[] {
  // Problems come in order, so every answered one but the last is done with.
  const answered = results.filter(({ trySeconds }) => trySeconds.length > 0);
  return answered
    .filter(({ points, trySeconds }, idx) => idx < answered.length - 1 || points > 0 || trySeconds.length >= RELAY_MAX_TRIES)
    .map(({ points }) => points);
}

/** What a team has scored so far, from the list it came in. A match the list
 * has no full result of, a running one above all, is read with `getMatchState`. */
export async function teamResult(
  team: TeamModelDto, getMatchState: (matchId: string) => Promise<MatchStateDto>,
): Promise<TeamResult> {
  const relay = async ({ relayMatch: match }: TeamModelDto): Promise<TeamResult['relay']> => {
    if (match.state === 'NOT STARTED') return undefined;
    if (match.state === 'FINISHED' && match.relayResults) return { points: match.score, problemPoints: problemPointsOf(match.relayResults) };
    const { G } = await getMatchState(match.matchID);
    return { points: G.points, problemPoints: 'previousPoints' in G ? G.previousPoints : [] };
  };
  const strategy = async ({ strategyMatch: match }: TeamModelDto): Promise<TeamResult['strategy']> => {
    if (match.state === 'NOT STARTED') return undefined;
    return { points: match.state === 'FINISHED' ? match.score : (await getMatchState(match.matchID)).G.points };
  };
  const [relayResult, strategyResult] = await Promise.all([relay(team), strategy(team)]);
  return { teamName: team.teamName, joinCode: team.joinCode ?? '', relay: relayResult, strategy: strategyResult };
}
