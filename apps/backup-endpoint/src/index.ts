// The Lambda entry: `index.login` and `index.upload`, one function each
// (backup-endpoint.yaml). Everything here is wiring; the handlers'
// behaviour is in login.ts and upload.ts.
import { S3Client } from '@aws-sdk/client-s3';
import { readLoginConfig, readUploadConfig } from './config.ts';
import { consoleLog, refuse, type UrlEvent, type UrlResult } from './http.ts';
import { makeLogin } from './login.ts';
import { s3Reader, s3Store } from './s3.ts';
import { cachedTeams } from './teams_cache.ts';
import { makeUpload } from './upload.ts';

const client = new S3Client({});

type Handler = (event: UrlEvent) => Promise<UrlResult>;

/** How long a login instance trusts the teams.json it read: a replaced file
 * reaches every instance within this (docs/DEPLOYMENT.md). */
const TEAMS_TTL_MS = 60_000;

// Built on the first call, from the function's environment. A configuration
// the stack should not have accepted answers JSON, as every other refusal does,
// and is tried again on the next call; the log names the variable, never its value.
function lazily(name: string, build: () => Handler): Handler {
  let handler: Handler | undefined;
  return event => {
    try {
      handler ??= build();
    } catch (error) {
      consoleLog({ event: name, outcome: 'bad-config', error: error instanceof Error ? error.message : 'unknown' });
      return Promise.resolve(refuse(500, 'CONFIG'));
    }
    return handler(event);
  };
}

export const login = lazily('login', () => {
  const config = readLoginConfig(process.env);
  return makeLogin({
    config,
    loadTeams: cachedTeams({
      fetch: s3Reader(client, config.bucket, config.teamsKey), now: Date.now, log: consoleLog, ttlMs: TEAMS_TTL_MS,
    }),
    now: Date.now, log: consoleLog,
    sleep: ms => new Promise(resolve => setTimeout(resolve, ms)),
  });
});

export const upload = lazily('upload', () => {
  const config = readUploadConfig(process.env);
  return makeUpload({ config, store: s3Store(client, config.bucket), now: Date.now, log: consoleLog, counts: new Map() });
});
