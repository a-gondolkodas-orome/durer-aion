import type { Ctx } from "boardgame.io";
import type { TeamModelDto } from "common-frontend/core";
import { servesBackup } from "./backup-endpoint";
import { readPersistedLog } from "./bgio-log";
import { readStoredTeamState } from "./stored-team-state";
import { queueUpload } from "./upload-queue";

// Uploading play data is not something a team's move depends on, and
// `sendGameData` runs inside game reducers, so nothing here may throw. Only the
// backup page uploads (backup-endpoint.ts).
function sendData(fileName: string, content: string, replaces?: string, team = readStoredTeamState()) {
  if (!servesBackup() || !team?.teamId || !team.credentials) return;
  // The function takes no other character in a name. scoring.ts reads the names.
  const name = fileName.replace(/[^A-Za-z0-9_.-]/g, "-");
  queueUpload({ teamId: team.teamId, token: team.credentials, name, content, replaces });
}

const randomID = Math.floor(Math.random() * 900000) + 100000;

function now() {
  const date = new Date()
  // Removing ":", because Windows can not process it if the file name contains it.
  const result = date.toISOString().replace(/[^A-Za-z0-9]+/g, '').slice(0, -1)
  return result;
}

export function sendDataLogin(teamState: TeamModelDto) {
  sendData(randomID + "_login_" + now(), "", undefined, teamState);
}

export interface SendGameDataParams {
  component: "relay" | "strategy";
  phase: "start" | "step" | "end";
  answer?: number | null;
  // Only these two fields are read here (relay's problem counter and the
  // wrapper's score); the rest of G rides along in the JSON payload.
  G?: { currentProblem?: number; points?: number };
  ctx?: Ctx;
}

// boardgame.io appends a step's own entries to the match log *after* the
// reducer that reported the step returns, and revokes the draft `G` and `ctx`
// at the same moment. So the state is copied now and the file goes out once
// the log is complete — one upload per step, as before.
//
// `logStorageKey` is the key the client gave `localWithBots`;
// without one the file claims no log rather than an empty one.
function sendStrategyStep(fileName: string, reported: object, logStorageKey?: string) {
  const state = JSON.parse(JSON.stringify(reported)) as object;
  setTimeout(() => {
    const log = logStorageKey === undefined ? undefined : readPersistedLog(logStorageKey);
    // The log holds every step so far, so the newest file stands in for one still waiting.
    sendData(fileName, JSON.stringify({ ...state, log }), "stratstep");
  });
}

/// `logStorageKey` reaches the strategy step alone: it is the only file whose
/// live counterpart is a log the organisers can fetch from the server.
export function sendGameData(params: SendGameDataParams, logStorageKey?: string) {
  const { component, phase, answer, G, ctx } = params;
  switch (phase) {
    case "start":
      sendData(randomID + "_" + component + "start_" + now(), "");
      break;
    case "step":
      switch (component) {
        case "relay": {
          const problemNumber = G?.currentProblem;
          sendData(randomID + "_" + component + "_" + problemNumber + "_" + answer + "_" + now(), JSON.stringify({ G, ctx }));
          break;
        }
        case "strategy":
          sendStrategyStep(randomID + "_stratstep_" + now(), { G, ctx }, logStorageKey);
          break;
        default:
          break;
      }
      break;
    case "end": {
      const points = G?.points;
      sendData(randomID + "_" + component + "end_" + points + "_" + now(), JSON.stringify({ G, ctx }));
      break;
    }
    default:
      break;
  }
}
