import { useSyncExternalStore } from 'react';
import { currentServerOffsetMs, subscribeServerOffset } from '../utils/server-clock-store';

export const useServerOffsetMs = (): number =>
  useSyncExternalStore(subscribeServerOffset, currentServerOffsetMs, currentServerOffsetMs);
