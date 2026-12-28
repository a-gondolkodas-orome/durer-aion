import { upload } from './index.ts';

describe('the Lambda entry', () => {
  it('answers JSON when the function is misconfigured, naming the variable but not its value', async () => {
    const write = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.stubEnv('BUCKET', 'bucket');
    vi.stubEnv('TOKEN_SECRET', 'short-secret');
    try {
      const event = { requestContext: { http: { method: 'POST' } }, body: '{}' };
      const result = await upload(event);
      expect(result.statusCode).toBe(500);
      expect(JSON.parse(result.body)).toEqual({ error: 'CONFIG' });
      const logged = JSON.stringify(write.mock.calls);
      expect(logged).toContain('TOKEN_SECRET');
      expect(logged).not.toContain('short-secret');
    } finally {
      vi.unstubAllEnvs();
      write.mockRestore();
    }
  });
});
