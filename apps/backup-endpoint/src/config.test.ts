import { DEFAULTS, readLoginConfig, readUploadConfig } from './config.ts';

const login = {
  BUCKET: 'bucket', PEPPER: 'p'.repeat(32), TOKEN_SECRET: 's'.repeat(32),
  ROUND_START: '2026-11-20T15:00+01:00', ROUND_END: '2026-11-20T19:00+01:00',
};
const upload = { BUCKET: 'bucket', FOLDER: '2026-online', TOKEN_SECRET: 's'.repeat(32) };

describe('readLoginConfig', () => {
  it('reads the window and the 12 h token lifetime by default', () => {
    const config = readLoginConfig(login);
    expect(config.roundStart).toBe(Date.parse('2026-11-20T14:00Z'));
    expect(config.roundEnd - config.roundStart).toBe(4 * 3600_000);
    expect(config.tokenTtlMs).toBe(DEFAULTS.TOKEN_TTL_HOURS * 3600_000);
    expect(DEFAULTS.TOKEN_TTL_HOURS).toBe(12);
    expect(config.teamsKey).toBe('config/teams.json');
    expect(config.wrongCodesPerIp).toBe(20);
    expect(readLoginConfig({ ...login, WRONG_CODES_PER_IP: '5' }).wrongCodesPerIp).toBe(5);
  });

  it('refuses a short secret without echoing it', () => {
    expect(() => readLoginConfig({ ...login, PEPPER: 'short-pepper' })).toThrow(/^PEPPER must be at least 32/);
    expect(() => readLoginConfig({ ...login, PEPPER: 'short-pepper' })).not.toThrow(/short-pepper/);
  });

  it('refuses a window with no time zone, or one that ends before it starts', () => {
    expect(() => readLoginConfig({ ...login, ROUND_START: '2026-11-20T15:00' })).toThrow(/ROUND_START/);
    expect(() => readLoginConfig({ ...login, ROUND_END: login.ROUND_START })).toThrow(/ROUND_END/);
  });
});

describe('readUploadConfig', () => {
  it('takes the limits #717 settled on by default', () => {
    expect(readUploadConfig(upload)).toMatchObject({ maxFileBytes: 256 * 1024, maxFilesPerTeam: 2000 });
    expect(readUploadConfig({ ...upload, MAX_FILE_BYTES: '1000' }).maxFileBytes).toBe(1000);
  });

  it('refuses a folder that could reach teams.json or leave the bucket path', () => {
    for (const FOLDER of ['config', 'config/x', '../x', 'a//b', '/a', 'a/']) {
      expect(() => readUploadConfig({ ...upload, FOLDER })).toThrow(/FOLDER/);
    }
  });

  it('needs no pepper', () => {
    expect(() => readUploadConfig(upload)).not.toThrow();
  });
});
