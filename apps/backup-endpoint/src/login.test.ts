import { codeHash } from './codes.ts';
import type { LoginConfig } from './config.ts';
import type { UrlEvent } from './http.ts';
import { WRONG_CODE_DELAY_MS, makeLogin } from './login.ts';
import type { TeamsFile } from './teams_file.ts';
import { verifyToken } from './token.ts';

const config: LoginConfig = {
  bucket: 'bucket', teamsKey: 'config/teams.json', pepper: 'p'.repeat(32), tokenSecret: 's'.repeat(32),
  tokenTtlMs: 12 * 3600_000,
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

function setup(now = 1_500_000) {
  const log = vi.fn();
  const sleep = vi.fn(() => Promise.resolve());
  const loadTeams = vi.fn(() => Promise.resolve(teams));
  const login = makeLogin({ config, loadTeams, now: () => now, sleep, log });
  return { log, sleep, loadTeams, login };
}

const post = (body: unknown, method = 'POST'): UrlEvent =>
  ({ requestContext: { http: { method } }, body: typeof body === 'string' ? body : JSON.stringify(body) });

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

  it('answers a wrong or malformed code with 401, after the delay', async () => {
    for (const code of ['999-9999-999', 'nonsense']) {
      const { login, sleep } = setup();
      const result = await login(post({ code }));
      expect(result.statusCode).toBe(401);
      expect(JSON.parse(result.body)).toEqual({ error: 'WRONG_CODE' });
      expect(sleep).toHaveBeenCalledWith(WRONG_CODE_DELAY_MS);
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
});
