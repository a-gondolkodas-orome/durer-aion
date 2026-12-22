import { createHmac, timingSafeEqual } from 'node:crypto';

/** What a team token vouches for. */
export interface TeamClaim {
  teamId: string;
  competitionId: string;
  /** The round's name (teams_file.ts): the folder the team's uploads go to. */
  round: string;
  /** Milliseconds since the epoch. */
  expiresAt: number;
}

const mac = (secret: string, payload: string) =>
  createHmac('sha256', secret).update(payload).digest();

/** `<payload>.<mac>`, both base64url: the payload is the claim as JSON, which
 * the page may read but not change. */
export function issueToken(secret: string, claim: TeamClaim): string {
  const payload = Buffer.from(JSON.stringify(
    { t: claim.teamId, c: claim.competitionId, r: claim.round, e: claim.expiresAt })).toString('base64url');
  return `${payload}.${mac(secret, payload).toString('base64url')}`;
}

/** The claim a token carries, or null if it was not issued with `secret` or
 * has expired by `now`. */
export function verifyToken(secret: string, token: string, now: number): TeamClaim | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sent] = parts;
  const expected = mac(secret, payload);
  const given = Buffer.from(sent, 'base64url');
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  let claim: unknown;
  try {
    claim = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  if (typeof claim !== 'object' || claim === null) return null;
  const { t, c, r, e } = claim as Record<string, unknown>;
  if (typeof t !== 'string' || typeof c !== 'string' || typeof r !== 'string' || typeof e !== 'number') return null;
  if (!(now < e)) return null;
  return { teamId: t, competitionId: c, round: r, expiresAt: e };
}
