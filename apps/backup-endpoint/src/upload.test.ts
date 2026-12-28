import type { UploadConfig } from './config.ts';
import type { UrlEvent } from './http.ts';
import { issueToken } from './token.ts';
import { makeUpload, type ObjectStore } from './upload.ts';

const config: UploadConfig = {
  bucket: 'bucket', tokenSecret: 's'.repeat(32), maxFileBytes: 100, maxFilesPerTeam: 3,
};
const now = Date.parse('2026-11-20T15:30:00.123Z');
const token = issueToken(config.tokenSecret, { teamId: 'id-1', competitionId: 'comp-1', round: '2026-online', expiresAt: now + 1 });

function setup() {
  const objects = new Map<string, { body: string, metadata: Record<string, string> }>();
  const store: ObjectStore = {
    putNew: vi.fn((key: string, body: string, metadata: Record<string, string>) => {
      if (objects.has(key)) return Promise.resolve('exists' as const);
      objects.set(key, { body, metadata });
      return Promise.resolve('written' as const);
    }),
  };
  const log = vi.fn();
  return { objects, store, log, upload: makeUpload({ config, store, now: () => now, log, counts: new Map() }) };
}

const post = (body: object): UrlEvent => ({ requestContext: { http: { method: 'POST' } }, body: JSON.stringify(body) });
const file = (fields: object = {}) => post({ token, name: 'relay_3_42.json', content: '{"G":1}', ...fields });

describe('upload', () => {
  it('writes the file under the token\'s team, stamped with the time it arrived', async () => {
    const { upload, objects } = setup();
    const result = await upload(file());
    expect(result.statusCode).toBe(201);
    expect(JSON.parse(result.body)).toEqual({ receivedAt: '2026-11-20T15:30:00.123Z' });
    expect([...objects]).toEqual([['uploads/2026-online/id-1/2026-11-20T153000.123Z_relay_3_42.json',
      { body: '{"G":1}', metadata: { 'received-at': '2026-11-20T15:30:00.123Z' } }]]);
  });

  it('writes under the token\'s team whatever team the body names', async () => {
    const { upload, objects } = setup();
    await upload(file({ teamId: 'id-2', folder: 'config' }));
    expect([...objects.keys()]).toEqual([expect.stringMatching(/^uploads\/2026-online\/id-1\//)]);
  });

  it('refuses a missing, forged or expired token before anything else', async () => {
    const { upload, store } = setup();
    const otherSecret = issueToken('t'.repeat(32), { teamId: 'id-1', competitionId: 'comp-1', round: '2026-online', expiresAt: now + 1 });
    const expired = issueToken(config.tokenSecret, { teamId: 'id-1', competitionId: 'comp-1', round: '2026-online', expiresAt: now });
    for (const bad of ['', otherSecret, expired]) {
      const result = await upload(file({ token: bad, name: '../../config/teams.json' }));
      expect(result.statusCode).toBe(401);
    }
    expect((await upload(post({ name: 'a', content: 'b' }))).statusCode).toBe(400);
    expect(store.putNew).not.toHaveBeenCalled();
  });

  it('refuses a name that is not a plain file name', async () => {
    const { upload } = setup();
    for (const name of ['', '../x', 'a/b', 'a:b', 'x'.repeat(201)]) {
      expect((await upload(file({ name }))).statusCode).toBe(400);
    }
  });

  it('refuses content over the limit in bytes, not characters', async () => {
    const { upload } = setup();
    expect((await upload(file({ content: 'x'.repeat(100) }))).statusCode).toBe(201);
    expect((await upload(file({ name: 'b', content: 'é'.repeat(51) }))).statusCode).toBe(413);
    expect((await upload(post({ token, name: 'c', content: 'x'.repeat(10_000) }))).statusCode).toBe(413);
  });

  it('refuses a team past its cap with 429', async () => {
    const { upload } = setup();
    for (const name of ['a', 'b', 'c']) expect((await upload(file({ name }))).statusCode).toBe(201);
    expect((await upload(file({ name: 'd' }))).statusCode).toBe(429);
  });

  it('counts toward the cap only the files it wrote', async () => {
    const { upload, store } = setup();
    vi.mocked(store.putNew).mockRejectedValueOnce(new Error('SlowDown')).mockRejectedValueOnce(new Error('SlowDown'));
    for (const name of ['a', 'a']) expect((await upload(file({ name }))).statusCode).toBe(500);
    expect((await upload(file({ name: 'a' }))).statusCode).toBe(201);
    expect((await upload(file({ name: 'a' }))).statusCode).toBe(409);
    for (const name of ['b', 'c']) expect((await upload(file({ name }))).statusCode).toBe(201);
    expect((await upload(file({ name: 'd' }))).statusCode).toBe(429);
  });

  it('never replaces a file', async () => {
    const { upload, objects } = setup();
    await upload(file());
    expect((await upload(file({ content: 'other' }))).statusCode).toBe(409);
    expect([...objects.values()].map(({ body }) => body)).toEqual(['{"G":1}']);
  });

  it('answers 500 when the store fails, naming no content', async () => {
    const { upload, store, log } = setup();
    vi.mocked(store.putNew).mockRejectedValueOnce(new Error('{"G":1} could not be written'));
    expect((await upload(file())).statusCode).toBe(500);
    expect(JSON.stringify(log.mock.calls)).not.toContain('{\\"G\\":1}');
  });

  it('logs neither the token nor the content', async () => {
    const { upload, log } = setup();
    await upload(file());
    await upload(file({ token: `${token}x` }));
    const logged = JSON.stringify(log.mock.calls);
    expect(logged).toContain('id-1');
    expect(logged).not.toContain(token.split('.')[1]);
    expect(logged).not.toContain('"G"');
  });
});
