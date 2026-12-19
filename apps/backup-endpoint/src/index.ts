// The Lambda entry: `index.login` and `index.upload`, one function each
// (infra/backup-endpoint.yaml). Everything here is wiring; the handlers'
// behaviour is in login.ts and upload.ts.
import { S3Client } from '@aws-sdk/client-s3';
import { readLoginConfig, readUploadConfig } from './config.ts';
import { consoleLog, type UrlEvent, type UrlResult } from './http.ts';
import { makeLogin } from './login.ts';
import { readObject, s3Store } from './s3.ts';
import { parseTeamsFile, type TeamsFile } from './teams_file.ts';
import { makeUpload } from './upload.ts';

const client = new S3Client({});

type Handler = (event: UrlEvent) => Promise<UrlResult>;
let loginHandler: Handler | undefined;
let uploadHandler: Handler | undefined;

// Read once per instance. A failed read is not kept, so the next login tries
// again; a new teams.json reaches only instances started after it is uploaded.
let teams: Promise<TeamsFile> | undefined;

export const login: Handler = event => {
  loginHandler ??= (() => {
    const config = readLoginConfig(process.env);
    const loadTeams = () => teams ??= readObject(client, config.bucket, config.teamsKey)
      .then(parseTeamsFile)
      .catch((error: unknown) => {
        teams = undefined;
        throw error;
      });
    return makeLogin({
      config, loadTeams, now: Date.now, log: consoleLog,
      sleep: ms => new Promise(resolve => setTimeout(resolve, ms)),
    });
  })();
  return loginHandler(event);
};

export const upload: Handler = event => {
  uploadHandler ??= (() => {
    const config = readUploadConfig(process.env);
    return makeUpload({ config, store: s3Store(client, config.bucket), now: Date.now, log: consoleLog, counts: new Map() });
  })();
  return uploadHandler(event);
};
