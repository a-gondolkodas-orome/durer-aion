import type { UploadConfig } from './config.ts';
import { json, readJsonObject, refuse, type Log, type UrlEvent, type UrlResult } from './http.ts';
import { verifyToken } from './token.ts';

/** Where uploads are written; `putNew` never replaces an object. */
export interface ObjectStore {
  putNew(key: string, body: string, metadata: Record<string, string>): Promise<'written' | 'exists'>;
}

export interface UploadDeps {
  config: UploadConfig;
  store: ObjectStore;
  now: () => number;
  log: Log;
  /** Files written per team and round by this instance. Each instance counts on its own,
   * so the cap a team meets is this function's reserved concurrency times
   * `maxFilesPerTeam` at the most. */
  counts: Map<string, number>;
}

const NAME = /^[A-Za-z0-9_.-]{1,200}$/;

// The body is JSON around the content, whose escaping can make it longer than
// the content itself; `content` is held to the limit exactly once parsed.
const envelope = (maxFileBytes: number) => 2 * maxFileBytes + 4096;

/** `POST {token, name, content}` → `{receivedAt}`, the file written under the
 * token's round and team at `uploads/<round>/<teamId>/<receivedAt>_<name>`. */
export function makeUpload({ config, store, now, log, counts }: UploadDeps) {
  return async (event: UrlEvent): Promise<UrlResult> => {
    const read = readJsonObject(event, envelope(config.maxFileBytes));
    if ('refused' in read) {
      log({ event: 'upload', outcome: 'refused', status: read.refused.statusCode });
      return read.refused;
    }
    const { token, name, content } = read.body;
    if (typeof token !== 'string' || typeof name !== 'string' || typeof content !== 'string') {
      return refuse(400, 'BAD_BODY');
    }
    const at = now();
    // The token first: without one, nothing else about the request is looked at.
    const claim = verifyToken(config.tokenSecret, token, at);
    if (claim === null) {
      log({ event: 'upload', outcome: 'bad-token' });
      return refuse(401, 'BAD_TOKEN');
    }
    const { teamId, round } = claim;
    const folder = `uploads/${round}/${teamId}`;
    if (!NAME.test(name)) {
      log({ event: 'upload', outcome: 'bad-name', teamId });
      return refuse(400, 'BAD_NAME');
    }
    const bytes = Buffer.byteLength(content);
    if (bytes > config.maxFileBytes) {
      log({ event: 'upload', outcome: 'too-large', teamId, bytes });
      return refuse(413, 'TOO_LARGE');
    }
    const count = counts.get(folder) ?? 0;
    if (count >= config.maxFilesPerTeam) {
      log({ event: 'upload', outcome: 'team-cap', teamId });
      return refuse(429, 'TEAM_CAP');
    }
    // Taken before the write, so concurrent uploads cannot pass the cap together,
    // and given back when nothing was written, so a retried failure costs nothing.
    counts.set(folder, count + 1);
    const release = () => { counts.set(folder, (counts.get(folder) ?? 1) - 1); };

    const receivedAt = new Date(at).toISOString();
    // No `:` in the key, which a Windows download cannot name a file with.
    const key = `${folder}/${receivedAt.replace(/:/g, '')}_${name}`;
    let written: 'written' | 'exists';
    try {
      written = await store.putNew(key, content, { 'received-at': receivedAt });
    } catch (error) {
      release();
      log({ event: 'upload', outcome: 'store-failed', teamId, error: error instanceof Error ? error.name : 'unknown' });
      return refuse(500, 'STORE_FAILED');
    }
    if (written === 'exists') {
      release();
      log({ event: 'upload', outcome: 'exists', teamId });
      return refuse(409, 'EXISTS');
    }
    log({ event: 'upload', outcome: 'ok', teamId, bytes });
    return json(201, { receivedAt });
  };
}
