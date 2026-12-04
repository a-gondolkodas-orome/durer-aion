/// The server's clock less the browser's, in milliseconds, as the page last
/// measured it. A property of this browser and the server, not of the team
/// logged in: it outlives a logout. Zero until measured, and in the local apps,
/// which never measure: their match runs by the browser's clock. Plain module
/// state, as team-state-store.ts is; `useServerOffsetMs` reads it in a component.
let offsetMs = 0;
const listeners = new Set<() => void>();

/// The offset from a reading `serverTime` the server took between `sentAt` and
/// `arrivedAt`, taken against the middle of the two: off by at most half the
/// round trip, which on a slow school network can be seconds (#715).
export function serverOffsetMs(serverTime: string, sentAt: number, arrivedAt = Date.now()): number {
  return Date.parse(serverTime) - (sentAt + arrivedAt) / 2;
}

export const subscribeServerOffset = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const currentServerOffsetMs = () => offsetMs;

export const setServerOffsetMs = (next: number) => {
  offsetMs = next;
  for (const listener of listeners) listener();
};
