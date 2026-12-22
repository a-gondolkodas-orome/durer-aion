import { codeHash, normaliseCode } from './codes.ts';
import type { LoginConfig } from './config.ts';
import { json, readJsonObject, refuse, type Log, type UrlEvent, type UrlResult } from './http.ts';
import { isOpen, type TeamsFile } from './teams_file.ts';
import { issueToken } from './token.ts';

/** How long a wrong code waits for its answer: with the function's reserved
 * concurrency, what bounds how fast codes can be guessed. */
export const WRONG_CODE_DELAY_MS = 500;

const MAX_BODY_BYTES = 1024;

export interface LoginDeps {
  config: LoginConfig;
  /** teams.json as the instance last read it (teams_cache.ts); throws while it has none. */
  loadTeams: () => Promise<TeamsFile>;
  now: () => number;
  sleep: (ms: number) => Promise<void>;
  log: Log;
}

/** `POST {code}` → `{teamId, teamName, competitionId, token, expiresAt}`. */
export function makeLogin({ config, loadTeams, now, sleep, log }: LoginDeps) {
  return async (event: UrlEvent): Promise<UrlResult> => {
    const at = now();
    const read = readJsonObject(event, MAX_BODY_BYTES);
    if ('refused' in read) {
      log({ event: 'login', outcome: 'refused', status: read.refused.statusCode });
      return read.refused;
    }
    const { code } = read.body;
    if (typeof code !== 'string') return refuse(400, 'BAD_BODY');

    let file: TeamsFile;
    try {
      file = await loadTeams();
    } catch (error) {
      // Before teams.json is uploaded, or while the bucket cannot be read: an
      // answer the page can read, not the function URL's bare 502.
      log({ event: 'login', outcome: 'teams-unavailable', error: error instanceof Error ? error.name : 'unknown' });
      return refuse(503, 'TEAMS_UNAVAILABLE');
    }
    const normalised = normaliseCode(code);
    const team = normalised === null ? undefined : file.teams[codeHash(config.pepper, normalised)];
    if (!isOpen(team?.window ?? file.round.window, at)) {
      // The same answer and wait for a right code and a wrong one, so outside the
      // round nothing says which it was.
      await sleep(WRONG_CODE_DELAY_MS);
      log({ event: 'login', outcome: 'closed' });
      return refuse(403, 'ROUND_CLOSED');
    }
    if (team === undefined) {
      // A malformed code waits like a wrong one, so the answer's timing says nothing about its form.
      await sleep(WRONG_CODE_DELAY_MS);
      log({ event: 'login', outcome: 'wrong-code' });
      return refuse(401, 'WRONG_CODE');
    }

    const expiresAt = at + config.tokenTtlMs;
    const token = issueToken(config.tokenSecret, { teamId: team.teamId, competitionId: team.competitionId, round: file.round.name, expiresAt });
    log({ event: 'login', outcome: 'ok', teamId: team.teamId });
    const { teamId, teamName, competitionId } = team;
    return json(200, { teamId, teamName, competitionId, token, expiresAt });
  };
}
