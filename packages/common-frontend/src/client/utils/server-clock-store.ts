/// How far the server's clock is from the browser's, as the page last
/// measured it. A property of this browser and the server, not of the team
/// logged in: it outlives a logout. The local apps never measure, and count by
/// the browser's clock, which is the clock their match runs by. Plain module
/// state, as team-state-store.ts is; `useServerClock` reads it in a component.
export interface ServerClock {
  /// The server's clock less the browser's.
  offsetMs: number;
  /// When the offset was measured, by the browser's clock.
  measuredAt: number;
}

/// The clock from a reading `serverTime` the server took between `sentAt` and
/// `arrivedAt`, taken against the middle of the two: off by at most half the
/// round trip, which on a slow school network can be seconds (#715), and by
/// none of it when the way there and back take as long and the server reads
/// its clock as soon as the request arrives.
export function serverClockFrom(serverTime: string, sentAt: number, arrivedAt = Date.now()): ServerClock {
  return { offsetMs: Date.parse(serverTime) - (sentAt + arrivedAt) / 2, measuredAt: arrivedAt };
}

let clock: ServerClock | undefined = undefined;
const listeners = new Set<() => void>();

export const subscribeServerClock = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const currentServerClock = () => clock;

/// `undefined` clears it, for tests.
export const setServerClock = (next: ServerClock | undefined) => {
  if (Object.is(next, clock)) return;
  clock = next;
  for (const listener of listeners) listener();
};
