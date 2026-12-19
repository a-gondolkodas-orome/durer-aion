import { codeHash, normaliseCode } from './codes.ts';
import type { LoginConfig } from './config.ts';
import { json, readJsonObject, refuse, type Log, type UrlEvent, type UrlResult } from './http.ts';
import type { TeamsFile } from './teams_file.ts';
import { issueToken } from './token.ts';

/** How long a wrong code waits for its answer: with the function's reserved
 * concurrency, what bounds how fast codes can be guessed. */
export const WRONG_CODE_DELAY_MS = 500;

const MAX_BODY_BYTES = 1024;

export interface LoginDeps {
  config: LoginConfig;
  /** teams.json, read once per instance (index.ts). */
  loadTeams: () => Promise<TeamsFile>;
  now: () => number;
  sleep: (ms: number) => Promise<void>;
  log: Log;
}

/** `POST {code}` → `{teamId, teamName, competitionId, token, expiresAt}`. */
export function makeLogin({ config, loadTeams, now, sleep, log }: LoginDeps) {
  return async (event: UrlEvent): Promise<UrlResult> => {
    const at = now();
    // Before the body is read, so outside the round a guess costs nothing.
    if (at < config.roundStart || at > config.roundEnd) {
      log({ event: 'login', outcome: 'closed' });
      return refuse(403, 'ROUND_CLOSED');
    }
    const read = readJsonObject(event, MAX_BODY_BYTES);
    if ('refused' in read) {
      log({ event: 'login', outcome: 'refused', status: read.refused.statusCode });
      return read.refused;
    }
    const { code } = read.body;
    if (typeof code !== 'string') return refuse(400, 'BAD_BODY');

    const normalised = normaliseCode(code);
    const team = normalised === null ? undefined
      : (await loadTeams()).teams[codeHash(config.pepper, normalised)] as TeamsFile['teams'][string] | undefined;
    if (team === undefined) {
      // A malformed code waits like a wrong one, so the answer's timing says nothing about its form.
      await sleep(WRONG_CODE_DELAY_MS);
      log({ event: 'login', outcome: 'wrong-code' });
      return refuse(401, 'WRONG_CODE');
    }

    const expiresAt = at + config.tokenTtlMs;
    const token = issueToken(config.tokenSecret, { teamId: team.teamId, competitionId: team.competitionId, expiresAt });
    log({ event: 'login', outcome: 'ok', teamId: team.teamId });
    return json(200, { ...team, token, expiresAt });
  };
}
