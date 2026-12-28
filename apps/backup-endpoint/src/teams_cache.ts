import type { Log } from './http.ts';
import { parseTeamsFile, type TeamsFile } from './teams_file.ts';

/** teams.json as last stored: its text and the ETag to ask again with, or
 * 'not-modified' when the stored file still has the ETag it was asked with. */
export type FetchTeams = (etag: string | undefined) => Promise<{ text: string, etag?: string } | 'not-modified'>;

export interface TeamsCacheDeps {
  fetch: FetchTeams;
  now: () => number;
  log: Log;
  /** How long a read is trusted before the bucket is asked again. */
  ttlMs: number;
}

/** teams.json for the login function, read again at most once per `ttlMs`, so
 * a replaced file reaches every instance within that time with nothing else to
 * do. A failed or invalid read keeps the file read before it, if there is one:
 * a bucket hiccup or a broken upload logs `reload-failed` and locks no team
 * out. Throws only while no file has been read yet. */
export function cachedTeams({ fetch, now, log, ttlMs }: TeamsCacheDeps): () => Promise<TeamsFile> {
  let cached: { file: TeamsFile, etag?: string, checkedAt: number } | undefined;
  return async () => {
    if (cached !== undefined && now() - cached.checkedAt < ttlMs) return cached.file;
    try {
      const read = await fetch(cached?.etag);
      if (read === 'not-modified') {
        if (cached === undefined) throw new Error('teams.json answered not-modified to a first read.');
        cached = { ...cached, checkedAt: now() };
      } else {
        cached = { file: parseTeamsFile(read.text), etag: read.etag, checkedAt: now() };
        log({ event: 'teams', outcome: 'loaded', teams: Object.keys(cached.file.teams).length });
      }
    } catch (error) {
      if (cached === undefined) throw error;
      log({ event: 'teams', outcome: 'reload-failed', error: error instanceof Error ? error.name : 'unknown' });
      // Asked again only after a full TTL, so a broken file is not read on every login.
      cached = { ...cached, checkedAt: now() };
    }
    return cached.file;
  };
}
