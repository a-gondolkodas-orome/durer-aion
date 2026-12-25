import { codeHash } from './codes.ts';
import type { LoginConfig } from './config.ts';
import type { UrlEvent } from './http.ts';
import { FREE_WRONG_CODES, WRONG_CODE_DELAY_MS, WRONG_CODE_WINDOW_MS, makeLogin } from './login.ts';
import type { TeamsFile } from './teams_file.ts';
import { verifyToken } from './token.ts';

const config: LoginConfig = {
  bucket: 'bucket', teamsKey: 'config/teams.json', pepper: 'p'.repeat(32), tokenSecret: 's'.repeat(32),
  tokenTtlMs: 12 * 3600_000, wrongCodesPerIp: 5,
};
const team = { teamId: 'id-1', teamName: 'Egy', competitionId: 'comp-1' };
const at = (ms: number) => new Date(ms).toISOString();
const teams: TeamsFile = {
  version: 1,
  round: { name: '2026-online', window: { opensAt: at(1_000_000), closesAt: at(2_000_000_000) } },
  teams: {
    [codeHash(config.pepper, '111-2222-333')]: team,
    [codeHash(config.pepper, '000-0000-000')]: { teamId: 'id-t', teamName: 'Teszt', competitionId: 'comp-1', window: { opensAt: at(0) } },
    [codeHash(config.pepper, '444-5555-666')]:
      { teamId: 'id-l', teamName: 'Késő', competitionId: 'comp-1', window: { opensAt: at(3_000_000_000), closesAt: at(4_000_000_000) } },
  },
};

function setup(start = 1_500_000) {
  let now = start;
  const log = vi.fn();
  const sleep = vi.fn(() => Promise.resolve());
  const loadTeams = vi.fn(() => Promise.resolve(teams));
  const login = makeLogin({ config, loadTeams, now: () => now, sleep, log });
  return { log, sleep, loadTeams, login, advance: (ms: number) => { now += ms; } };
}

const post = (body: unknown, method = 'POST', sourceIp = '198.51.100.7'): UrlEvent =>
  ({ requestContext: { http: { method, sourceIp } }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const from = (sourceIp: string, code: string) => post({ code }, 'POST', sourceIp);

describe('login', () => {
  it('answers a right code with the team and a token for it, valid for the lifetime', async () => {
    const { login, sleep } = setup();
    const result = await login(post({ code: '111 2222 333' }));
    expect(result.statusCode).toBe(200);
    const body = JSON.parse(result.body) as Record<string, unknown>;
    expect(body).toMatchObject({ ...team, expiresAt: 1_500_000 + config.tokenTtlMs });
    expect(verifyToken(config.tokenSecret, body.token as string, 1_500_000))
      .toEqual({ teamId: 'id-1', competitionId: 'comp-1', round: '2026-online', expiresAt: 1_500_000 + config.tokenTtlMs });
    expect(sleep).not.toHaveBeenCalled();
  });

  it('answers a wrong or malformed code with 401, a source\'s first few at once and the rest after the delay', async () => {
    for (const code of ['999-9999-999', 'nonsense']) {
      const { login, sleep, advance } = setup();
      const wrong = async () => {
        const result = await login(post({ code }));
        expect(result.statusCode).toBe(401);
        expect(JSON.parse(result.body)).toEqual({ error: 'WRONG_CODE' });
      };
      for (let i = 0; i < FREE_WRONG_CODES; i++) await wrong();
      expect(sleep).not.toHaveBeenCalled();
      await wrong();
      expect(sleep.mock.calls).toEqual([[WRONG_CODE_DELAY_MS]]);
      advance(WRONG_CODE_WINDOW_MS);
      await wrong();
      expect(sleep).toHaveBeenCalledTimes(1);
    }
  });

  it('refuses a right code outside the round exactly as a wrong one', async () => {
    for (const now of [999_999, 2_000_000_000]) {
      for (const code of ['111-2222-333', '999-9999-999', 'nonsense']) {
        const { login, sleep } = setup(now);
        const result = await login(post({ code }));
        expect(result.statusCode).toBe(403);
        expect(JSON.parse(result.body)).toEqual({ error: 'ROUND_CLOSED' });
        expect(sleep).toHaveBeenCalledWith(WRONG_CODE_DELAY_MS);
      }
    }
  });

  it('lets a team in by its own window, in place of the round\'s', async () => {
    const early = setup(500);
    expect((await early.login(post({ code: '000-0000-000' }))).statusCode).toBe(200);
    expect((await setup().login(post({ code: '444-5555-666' }))).statusCode).toBe(403);
    expect((await setup(3_000_000_000).login(post({ code: '444-5555-666' }))).statusCode).toBe(200);
  });

  it('counts no try made before the round against its source', async () => {
    const { login, advance } = setup(999_990);
    for (let i = 0; i < 5; i++) await login(post({ code: '111-2222-333' }));
    advance(10);
    expect((await login(post({ code: '111-2222-333' }))).statusCode).toBe(200);
  });

  it('answers 503 while teams.json cannot be read, naming no code', async () => {
    const { login, log, loadTeams, sleep } = setup();
    loadTeams.mockRejectedValueOnce(Object.assign(new Error('111-2222-333'), { name: 'NoSuchKey' }));
    const result = await login(post({ code: '111-2222-333' }));
    expect(result.statusCode).toBe(503);
    expect(JSON.parse(result.body)).toEqual({ error: 'TEAMS_UNAVAILABLE' });
    expect(log).toHaveBeenCalledWith({ event: 'login', outcome: 'teams-unavailable', error: 'NoSuchKey' });
    expect(JSON.stringify(log.mock.calls)).not.toContain('111-2222-333');
    expect(sleep).not.toHaveBeenCalled();
  });

  it('refuses what is not a POST of {code}', async () => {
    const { login } = setup();
    expect((await login(post({ code: '111-2222-333' }, 'GET'))).statusCode).toBe(405);
    expect((await login(post('not json'))).statusCode).toBe(400);
    expect((await login(post({ code: 1112222333 }))).statusCode).toBe(400);
    expect((await login(post({ code: 'x'.repeat(2000) }))).statusCode).toBe(413);
  });

  it('reads a base64 body', async () => {
    const { login } = setup();
    const body = Buffer.from(JSON.stringify({ code: '111-2222-333' })).toString('base64');
    expect((await login({ requestContext: { http: { method: 'POST' } }, body, isBase64Encoded: true })).statusCode).toBe(200);
  });

  it('logs neither the code nor the token', async () => {
    const { login, log } = setup();
    const { body } = await login(post({ code: '111-2222-333' }));
    await login(post({ code: '999-9999-999' }));
    const logged = JSON.stringify(log.mock.calls);
    expect(logged).toContain('id-1');
    for (const secret of ['111-2222-333', '999-9999-999', (JSON.parse(body) as { token: string }).token]) {
      expect(logged).not.toContain(secret);
    }
  });

  describe('per source', () => {
    it('refuses a source past its wrong codes at once, right code too, until its window ends', async () => {
      const { login, sleep, loadTeams, advance } = setup();
      for (let i = 0; i < 5; i++) expect((await login(from('198.51.100.7', '999-9999-999'))).statusCode).toBe(401);
      sleep.mockClear();
      loadTeams.mockClear();
      const refused = await login(from('198.51.100.7', '111-2222-333'));
      expect(refused.statusCode).toBe(429);
      expect(JSON.parse(refused.body)).toEqual({ error: 'RATE_LIMITED', retryAfter: WRONG_CODE_WINDOW_MS / 1000 });
      expect(refused.headers['retry-after']).toBe(String(WRONG_CODE_WINDOW_MS / 1000));
      expect(sleep).not.toHaveBeenCalled();
      expect(loadTeams).not.toHaveBeenCalled();
      // Another source is not held back.
      expect((await login(from('198.51.100.8', '111-2222-333'))).statusCode).toBe(200);
      advance(WRONG_CODE_WINDOW_MS - 1);
      expect((await login(from('198.51.100.7', '111-2222-333'))).statusCode).toBe(429);
      advance(1);
      expect((await login(from('198.51.100.7', '111-2222-333'))).statusCode).toBe(200);
    });

    it('lets right codes through and counts only wrong ones', async () => {
      const { login } = setup();
      for (let i = 0; i < 5; i++) expect((await login(from('198.51.100.7', '111-2222-333'))).statusCode).toBe(200);
      for (const code of ['999-9999-999', 'nonsense', '1', '2']) await login(from('198.51.100.7', code));
      expect((await login(from('198.51.100.7', '111-2222-333'))).statusCode).toBe(200);
    });

    it('counts an IPv6 /64 as one source', async () => {
      const { login } = setup();
      for (const ip of ['2001:db8:1:2::1', '2001:db8:1:2::2', '2001:db8:1:2:ffff::9', '2001:db8:1:2::3', '2001:db8:1:2::4']) await login(from(ip, '999-9999-999'));
      expect((await login(from('2001:db8:1:2:abcd::1', '111-2222-333'))).statusCode).toBe(429);
      expect((await login(from('2001:db8:1:3::1', '111-2222-333'))).statusCode).toBe(200);
    });

    it('logs the source once, when it reaches the limit, by a name that is not its address', async () => {
      const { login, log } = setup();
      for (let i = 0; i < 7; i++) await login(from('198.51.100.7', '999-9999-999'));
      const limited = log.mock.calls.filter(([entry]) => (entry as { outcome: string }).outcome === 'source-limited');
      expect(limited).toEqual([[{ event: 'login', outcome: 'source-limited', source: expect.stringMatching(/^[0-9a-f]{12}$/) }]]);
      // Past the limit, a request writes nothing.
      expect(log).toHaveBeenCalledTimes(6);
      expect(JSON.stringify(log.mock.calls)).not.toContain('198.51.100');
    });
  });
});
