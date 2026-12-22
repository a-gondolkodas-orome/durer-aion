import { DEFAULTS, readLoginConfig, readUploadConfig } from './config.ts';

const login = {
  BUCKET: 'bucket', PEPPER: 'p'.repeat(32), TOKEN_SECRET: 's'.repeat(32),
};
const upload = { BUCKET: 'bucket', TOKEN_SECRET: 's'.repeat(32) };

describe('readLoginConfig', () => {
  it('reads the 12 h token lifetime by default', () => {
    const config = readLoginConfig(login);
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
});

describe('readUploadConfig', () => {
  it('takes the limits #717 settled on by default', () => {
    expect(readUploadConfig(upload)).toMatchObject({ maxFileBytes: 256 * 1024, maxFilesPerTeam: 2000 });
    expect(readUploadConfig({ ...upload, MAX_FILE_BYTES: '1000' }).maxFileBytes).toBe(1000);
  });

  it('needs no pepper', () => {
    expect(() => readUploadConfig(upload)).not.toThrow();
  });
});
