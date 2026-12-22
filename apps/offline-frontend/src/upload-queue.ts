import { I18nError, pendingUploadsStorageKey, teamStateStorageKey } from "common-frontend/core";
import { backupLogin, backupUpload } from "./backup-endpoint";
import { readStoredTeamState } from "./stored-team-state";

// The files not yet uploaded, oldest first, in localStorage: a school network
// that drops, a reload or a logout loses none. Each carries its team's token,
// so a file left behind goes up whoever is logged in.
interface PendingUpload {
  id: string;
  teamId: string;
  token: string;
  name: string;
  content: string;
  /** A file replaces the login's waiting one of the same kind: for files that hold all of the earlier one. */
  replaces?: string;
}

const MAX_WAIT_MS = 60_000;
/// Failures in a row before the page says so: a few seconds of them.
const STUCK_AFTER = 3;

// The queue when localStorage has no room for it, until it is empty.
let inMemory: PendingUpload[] | null = null;
let failures = 0;
let sending = false;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

// Read afresh each time: another tab may have changed it.
function readQueue(): PendingUpload[] {
  if (inMemory !== null) return inMemory;
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(pendingUploadsStorageKey()) ?? "[]");
    return Array.isArray(stored) ? stored as PendingUpload[] : [];
  } catch {
    return [];
  }
}

function writeQueue(queue: PendingUpload[]) {
  try {
    if (queue.length === 0) localStorage.removeItem(pendingUploadsStorageKey());
    else localStorage.setItem(pendingUploadsStorageKey(), JSON.stringify(queue));
    inMemory = null;
  } catch {
    inMemory = queue;
  }
}

function setFailures(count: number) {
  failures = count;
  listeners.forEach(listener => listener());
}

/// Queues a file and starts sending. Never throws: it runs inside game reducers.
export function queueUpload(upload: Omit<PendingUpload, "id">) {
  const kept = readQueue().filter(({ token, replaces }) =>
    upload.replaces === undefined || replaces !== upload.replaces || token !== upload.token);
  writeQueue([...kept, { ...upload, id: `${Date.now()}-${Math.random()}` }]);
  if (timer === undefined) void sendQueue();
}

/// A token lives 12 hours: a team still playing past it logs in again unseen.
/// False when that team is no longer logged in here, so nobody can.
async function renewToken(teamId: string): Promise<boolean> {
  const team = readStoredTeamState();
  if (team?.teamId !== teamId || team.joinCode === undefined) return false;
  try {
    const { token } = await backupLogin(team.joinCode);
    writeQueue(readQueue().map(upload => upload.teamId === teamId ? { ...upload, token } : upload));
    const now = readStoredTeamState();
    if (now?.teamId === teamId) localStorage.setItem(teamStateStorageKey(), JSON.stringify({ ...now, credentials: token }));
  } catch (error) {
    if (!(error instanceof I18nError)) throw error;
  }
  return true;
}

async function sendQueue(): Promise<void> {
  if (sending) return;
  sending = true;
  clearTimeout(timer);
  timer = undefined;
  try {
    for (let next = readQueue().at(0); next !== undefined; next = readQueue().at(0)) {
      const { id, name, teamId } = next;
      const outcome = await backupUpload(next);
      if (outcome === "retry" || (outcome === "bad-token" && await renewToken(teamId))) {
        setFailures(failures + 1);
        const wait = Math.min(MAX_WAIT_MS, 1000 * 2 ** (failures - 1)) * (0.5 + Math.random() / 2);
        timer = setTimeout(() => void sendQueue(), wait);
        return;
      }
      if (outcome !== "sent") console.warn(`upload given up (${outcome}): ${name}`);
      writeQueue(readQueue().filter(upload => upload.id !== id));
      setFailures(0);
    }
  } finally {
    sending = false;
  }
}

/// Sends what an earlier visit left, and tries at once when the network is back.
export function startUploads() {
  window.addEventListener("online", () => void sendQueue());
  void sendQueue();
}

export const uploadsStuck = () => failures >= STUCK_AFTER;

export function subscribeUploads(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
