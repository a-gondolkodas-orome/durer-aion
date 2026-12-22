// A practice link's address (#573): `/gyakorlo/<token>`.

const PRACTICE_PATH = '/gyakorlo/';

/** The address a practice link opens. */
export function practiceLink(token: string, origin = window.location.origin): string {
  return `${origin}${PRACTICE_PATH}${token}`;
}

/** The token a practice link's address carries, or undefined for any other address. */
export function practiceToken(pathname: string): string | undefined {
  if (!pathname.startsWith(PRACTICE_PATH)) return undefined;
  return pathname.slice(PRACTICE_PATH.length).split('/')[0] || undefined;
}
