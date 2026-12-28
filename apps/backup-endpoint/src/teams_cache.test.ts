import { codeHash } from './codes.ts';
import { cachedTeams, type FetchTeams } from './teams_cache.ts';
import type { TeamsFile } from './teams_file.ts';

const fileWith = (teamId: string): TeamsFile =>
  ({ version: 1, round: { name: 'r', window: { opensAt: '2026-11-20T15:00+01:00', closesAt: '2026-11-20T19:00+01:00' } }, teams: { [codeHash('p'.repeat(32), '111-2222-333')]: { teamId, teamName: 'Egy', competitionId: 'c-1' } } });
const stored = (teamId: string, etag: string) => ({ text: JSON.stringify(fileWith(teamId)), etag });
const teamIdOf = (file: TeamsFile) => Object.values(file.teams)[0].teamId;

// The reads a test expects, in order: one more is a failure.
const inTurn = (reads: (() => ReturnType<FetchTeams>)[]): FetchTeams => () => {
  const read = reads.shift();
  if (read === undefined) throw new Error('read once too often');
  return read();
};

function setup(fetch: FetchTeams) {
  let time = 0;
  const log = vi.fn();
  const fetchMock = vi.fn(fetch);
  const load = cachedTeams({ fetch: fetchMock, now: () => time, log, ttlMs: 60_000 });
  return { load, log, fetch: fetchMock, advance: (ms: number) => { time += ms; } };
}

describe('cachedTeams', () => {
  it('asks the bucket again only once the TTL has passed, with the ETag it holds', async () => {
    const { load, fetch, advance } = setup(etag => Promise.resolve(etag === undefined ? stored('id-1', 'e1') : 'not-modified'));
    expect(teamIdOf(await load())).toBe('id-1');
    advance(59_999);
    await load();
    expect(fetch).toHaveBeenCalledTimes(1);
    advance(1);
    expect(teamIdOf(await load())).toBe('id-1');
    expect(fetch).toHaveBeenLastCalledWith('e1');
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('takes a replaced file within the TTL', async () => {
    const { load, advance } = setup(etag => Promise.resolve(etag === undefined ? stored('id-1', 'e1') : stored('id-2', 'e2')));
    expect(teamIdOf(await load())).toBe('id-1');
    advance(60_000);
    expect(teamIdOf(await load())).toBe('id-2');
  });

  it('keeps the file it read when a later read fails or is not a teams file, and logs it', async () => {
    const { load, log, fetch, advance } = setup(inTurn([
      () => Promise.resolve(stored('id-1', 'e1')),
      () => Promise.reject(new Error('AccessDenied')),
      () => Promise.resolve({ text: '{"version":2}', etag: 'e3' }),
    ]));
    await load();
    for (let i = 0; i < 2; i++) {
      advance(60_000);
      expect(teamIdOf(await load())).toBe('id-1');
    }
    expect(log).toHaveBeenCalledWith(expect.objectContaining({ event: 'teams', outcome: 'reload-failed' }));
    // A failed read waits a full TTL too, rather than being retried on every login.
    await load();
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it('throws while it has no file, and tries again on the next call', async () => {
    const { load } = setup(inTurn([() => Promise.reject(new Error('NoSuchKey')), () => Promise.resolve(stored('id-1', 'e1'))]));
    await expect(load()).rejects.toThrow('NoSuchKey');
    expect(teamIdOf(await load())).toBe('id-1');
  });
});
