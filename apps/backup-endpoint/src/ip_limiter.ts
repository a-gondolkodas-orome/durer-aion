/** Who a login comes from, for counting its wrong codes: an IPv4 address
 * whole, an IPv6 address by its /64, since one connection is given a whole /64
 * and could otherwise take a fresh address for every guess. What cannot be
 * read as an address is its own key, as it is. */
export function sourceKey(ip: string): string {
  if (!ip.includes(':')) return ip;
  const lower = ip.toLowerCase();
  // An IPv4 address written as IPv6 (::ffff:1.2.3.4) is that IPv4 address.
  const mapped = /^::ffff:([0-9.]+)$/.exec(lower);
  if (mapped) return mapped[1];
  const halves = lower.split('::');
  if (halves.length > 2) return lower;
  const groups = (half: string) => half === '' ? [] : half.split(':');
  const head = groups(halves[0]);
  const tail = halves.length === 2 ? groups(halves[1]) : [];
  const missing = 8 - head.length - tail.length;
  if (halves.length === 2 ? missing < 1 : missing !== 0) return lower;
  const all = [...head, ...Array<string>(halves.length === 2 ? missing : 0).fill('0'), ...tail];
  if (!all.every(group => /^[0-9a-f]{1,4}$/.test(group))) return lower;
  return `${all.slice(0, 4).map(group => parseInt(group, 16).toString(16)).join(':')}::/64`;
}

export interface IpLimiterOptions {
  /** Wrong codes a source may send in one window; the next login is refused. */
  limit: number;
  windowMs: number;
  /** The most sources held at once, so a spray of addresses cannot exhaust memory. */
  maxSources: number;
}

/** Wrong codes counted by source, in one Lambda instance's memory. Each
 * instance counts on its own, and a new instance starts from nothing, so a
 * source may get a few times `limit`: what bounds guessing overall is still the
 * reserved concurrency and the wrong-code delay. What this adds is that one
 * source cannot hold the login function's few instances asleep (docs/DEPLOYMENT.md
 * § The backup round's endpoint). */
export function ipLimiter({ limit, windowMs, maxSources }: IpLimiterOptions) {
  // Insertion order is window-start order: a window that restarts re-inserts
  // its source, so the oldest windows are always first.
  const windows = new Map<string, { count: number, startedAt: number }>();

  const current = (key: string, now: number) => {
    const window = windows.get(key);
    if (window === undefined) return undefined;
    if (now - window.startedAt >= windowMs) {
      windows.delete(key);
      return undefined;
    }
    return window;
  };

  // The oldest windows go first: the expired ones, then, if a spray of
  // addresses filled the map with live windows, the oldest of those.
  const makeRoom = () => {
    for (const key of windows.keys()) {
      if (windows.size < maxSources) return;
      windows.delete(key);
    }
  };

  return {
    /** Milliseconds until `key` may log in again, or 0 if it may now. */
    blockedFor(key: string, now: number): number {
      const window = current(key, now);
      return window !== undefined && window.count >= limit ? window.startedAt + windowMs - now : 0;
    },
    /** Counts a wrong code from `key`; true when this one reaches the limit. */
    recordWrong(key: string, now: number): boolean {
      const window = current(key, now);
      if (window !== undefined) {
        window.count++;
        return window.count === limit;
      }
      makeRoom();
      windows.set(key, { count: 1, startedAt: now });
      return limit === 1;
    },
    get size() { return windows.size; },
  };
}

export type IpLimiter = ReturnType<typeof ipLimiter>;
