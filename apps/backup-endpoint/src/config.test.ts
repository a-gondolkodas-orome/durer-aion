import { readUploadConfig } from './config.ts';

const upload = { BUCKET: 'bucket', TOKEN_SECRET: 's'.repeat(32) };

describe('readUploadConfig', () => {
  it('takes the limits #717 settled on by default', () => {
    expect(readUploadConfig(upload)).toMatchObject({ maxFileBytes: 256 * 1024, maxFilesPerTeam: 2000 });
    expect(readUploadConfig({ ...upload, MAX_FILE_BYTES: '1000' }).maxFileBytes).toBe(1000);
  });

  it('refuses a short secret without echoing it', () => {
    expect(() => readUploadConfig({ ...upload, TOKEN_SECRET: 'short-secret' })).toThrow(/^TOKEN_SECRET must be at least 32/);
    expect(() => readUploadConfig({ ...upload, TOKEN_SECRET: 'short-secret' })).not.toThrow(/short-secret/);
  });
});
