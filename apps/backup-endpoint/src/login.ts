import { createHmac } from 'node:crypto';
import { codeHash, normaliseCode } from './codes.ts';
import type { LoginConfig } from './config.ts';
import { json, readJsonObject, refuse, type Log, type UrlEvent, type UrlResult } from './http.ts';
import { ipLimiter, sourceKey } from './ip_limiter.ts';
import { isOpen, type TeamsFile } from './teams_file.ts';
import { issueToken } from './token.ts';

/** How long a wrong code past the free ones waits for its answer: with the
 * function's reserved concurrency, what bounds how fast codes can be guessed. */
export const WRONG_CODE_DELAY_MS = 500;

/** Wrong codes of a source answered with no wait, in each window: a wait holds
 * one of the few instances, so a typo would keep other teams from logging in. */
export const FREE_WRONG_CODES = 3;

/** The window `wrongCodesPerIp` counts in. Past the limit, a source's logins
 * are refused at once, right codes too: otherwise past the limit it could
 * still guess, only faster. */
export const WRONG_CODE_WINDOW_MS = 10 * 60 * 1000;

/** Sources one instance remembers; 10,000 windows take a few megabytes. */
const MAX_SOURCES = 10_000;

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
  // Held for as long as the instance is: see ip_limiter.ts for what that does and does not give.
  const limiter = ipLimiter({ limit: config.wrongCodesPerIp, windowMs: WRONG_CODE_WINDOW_MS, maxSources: MAX_SOURCES });
  // The log names a source by a keyed hash: the same source is the same name
  // within a round, and the log holds no address.
  const sourceName = (key: string) => createHmac('sha256', config.pepper).update(`source:${key}`).digest('hex').slice(0, 12);

  return async (event: UrlEvent): Promise<UrlResult> => {
    const at = now();
    const source = sourceKey(event.requestContext.http.sourceIp ?? '');
    const blockedMs = limiter.blockedFor(source, at);
    if (blockedMs > 0) {
      // At once and with no log line: this is the answer a flood from one source gets,
      // so it holds an instance for as little as it can and writes nothing.
      const seconds = Math.ceil(blockedMs / 1000);
      return json(429, { error: 'RATE_LIMITED', retryAfter: seconds }, { 'retry-after': String(seconds) });
    }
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
      // round nothing says which it was. Not counted against the source: a school
      // trying its codes early must not start the round locked out.
      await sleep(WRONG_CODE_DELAY_MS);
      log({ event: 'login', outcome: 'closed' });
      return refuse(403, 'ROUND_CLOSED');
    }
    if (team === undefined) {
      // A malformed code waits like a wrong one, so the answer's timing says nothing about its form.
      const wrong = limiter.recordWrong(source, at);
      if (wrong === config.wrongCodesPerIp) {
        log({ event: 'login', outcome: 'source-limited', source: sourceName(source) });
      }
      if (wrong > FREE_WRONG_CODES) await sleep(WRONG_CODE_DELAY_MS);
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
