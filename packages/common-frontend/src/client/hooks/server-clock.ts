import { useSyncExternalStore } from 'react';
import { currentServerClock, subscribeServerClock, type ServerClock } from '../utils/server-clock-store';

export const useServerClock = (): ServerClock | undefined =>
  useSyncExternalStore(subscribeServerClock, currentServerClock, currentServerClock);
