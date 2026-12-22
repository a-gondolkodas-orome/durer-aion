// The Lambda entry: `index.upload`. Everything here is wiring; the
// handler's behaviour is in upload.ts.
import { S3Client } from '@aws-sdk/client-s3';
import { readUploadConfig } from './config.ts';
import { consoleLog, refuse, type UrlEvent, type UrlResult } from './http.ts';
import { s3Store } from './s3.ts';
import { makeUpload } from './upload.ts';

const client = new S3Client({});

type Handler = (event: UrlEvent) => Promise<UrlResult>;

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

export const upload = lazily('upload', () => {
  const config = readUploadConfig(process.env);
  return makeUpload({ config, store: s3Store(client, config.bucket), now: Date.now, log: consoleLog, counts: new Map() });
});
