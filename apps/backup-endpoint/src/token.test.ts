import { issueToken, verifyToken } from './token.ts';

const secret = 's'.repeat(32);
const claim = { teamId: 'team-1', competitionId: 'comp-1', round: '2026-online', expiresAt: 10_000 };

describe('team tokens', () => {
  it('carry their claim until they expire', () => {
    const token = issueToken(secret, claim);
    expect(verifyToken(secret, token, 9_999)).toEqual(claim);
    expect(verifyToken(secret, token, 10_000)).toBeNull();
  });

  it('are refused under another secret', () => {
    expect(verifyToken('t'.repeat(32), issueToken(secret, claim), 0)).toBeNull();
  });

  it('are refused when their claim is changed', () => {
    const [, mac] = issueToken(secret, claim).split('.');
    const forged = Buffer.from(JSON.stringify({ t: 'team-2', c: 'comp-1', e: 10_000 })).toString('base64url');
    expect(verifyToken(secret, `${forged}.${mac}`, 0)).toBeNull();
  });

  it('are refused when malformed', () => {
    for (const token of ['', '.', 'abc', 'a.b.c', `${issueToken(secret, claim)}x`]) {
      expect(verifyToken(secret, token, 0)).toBeNull();
    }
  });
});
