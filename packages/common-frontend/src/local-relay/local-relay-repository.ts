import i18n from "i18next";
import type { RelayEndReport, RelayReport } from "game";
import type { ClientRepository } from "../client/api-repository-interface";
import type { TeamModelDto } from "../client/dto/TeamStateDto";
import { relayPointsStorageKey, teamStateStorageKey } from "../client/utils/storage-keys";
import { readStoredTeamState } from "../client/utils/stored-team-state";

/** What a host of local relays tells the repository about its sets. A set is
 *  named by an id, which the "team" logs in with and is stored as its name. */
export interface LocalRelaySets {
  /** How long a set's relay lasts, or undefined for an id the host does not serve. */
  durationMinutes(setId: string): number | undefined;
  /** A relay of the set started. */
  onStarted?(setId: string): void;
  /** A relay of the set reached its end, the last problem answered or the time
   *  up: once a round, however many end reports it sends. */
  onFinished?(setId: string, points: number): void;
}

/// A relay played in the browser against the judge, with no server: the
/// stored team state is the session, and logging in picks a set. The relay
/// practice site serves its banks through it; the host gives the sets.
export class LocalRelayRepository implements ClientRepository {

  version = "OFFLINE" as const;

  constructor(private readonly sets: LocalRelaySets) {}

  startRelay(): Promise<void> {
    const teamState = getTeamStateFromLocal();
    if (!(teamState.pageState === 'HOME' && teamState.relayMatch.state === 'NOT STARTED' && teamState.strategyMatch.state !== 'IN PROGRESS')) {
      throw new Error(i18n.t('error.unexpected'));
    }
    const durationMinutes = this.sets.durationMinutes(teamState.teamName);
    if (durationMinutes === undefined) {
      throw new Error(i18n.t('error.unexpected'));
    }
    const newState = {
      ...teamState,
      pageState: 'RELAY',
      relayMatch: {
        state: 'IN PROGRESS',
        startAt: new Date(),
        endAt: addMin(new Date(), durationMinutes),
        matchID: "",
      },
    }
    this.sets.onStarted?.(teamState.teamName);
    // An earlier round's, which handleGameReport would take for this round's
    // finish.
    localStorage.removeItem(relayPointsStorageKey());
    localStorage.setItem(teamStateStorageKey(),
      JSON.stringify(newState)
    );
    return Promise.resolve();
  }

  // Relay only: nothing renders a strategy game, so nothing may call this.
  startStrategy(): Promise<void> {
    throw Error("NOT call this");
  }

  viewStrategy(): Promise<void> {
    throw Error("NOT call this");
  }

  toHome(): Promise<void> {
    const teamState = getTeamStateFromLocal();
    const newState = { ...teamState, pageState: 'HOME' }
    if (teamState.relayMatch.state === "IN PROGRESS") {
      const score = Number(localStorage.getItem(relayPointsStorageKey()))
      newState.relayMatch = {
        ...teamState.relayMatch,
        state: "FINISHED",
        endAt: new Date(),
        score: score,
      }
    }
    localStorage.setItem(teamStateStorageKey(), JSON.stringify(newState));
    return Promise.resolve();
  }

  // The stored team state is the session here: UserModel.logout removes it.
  getTeamState(): Promise<TeamModelDto | null> {
    return Promise.resolve(readStoredTeamState());
  }

  logout(): Promise<void> {
    return Promise.resolve();
  }

  // Persisted as if the game had reported it, for toHome() to read.
  keepRelayEnd(report: RelayEndReport): void {
    this.handleGameReport(report);
  }

  /** The reducer's report callback for the local client (`localRelayClient`):
   *  persists the score of an end report and tells the host of the finish. A
   *  step report needs nothing here. */
  handleGameReport(report: Pick<RelayReport, "component" | "phase"> & { G: { points: number } }): void {
    if (report.phase !== "end") {
      return;
    }
    const points = report.G.points;
    // A round can report its end more than once (see
    // ClientRepository.keepRelayEnd): each stores its score, but only the
    // first counts as a finish. startRelay() starts a round with none stored.
    const finishedBefore = localStorage.getItem(relayPointsStorageKey()) !== null;
    localStorage.setItem(relayPointsStorageKey(), String(points));
    // The stored state is null only when storage was cleared or corrupted
    // mid-round; the finish then goes unreported rather than mislabelled.
    const team = readStoredTeamState();
    if (team && !finishedBefore) {
      this.sets.onFinished?.(team.teamName, points);
    }
  }

  // The code is the id of the set to play.
  joinWithCode(joinCode: string): Promise<void> {
    if (this.sets.durationMinutes(joinCode) !== undefined) {
      // There is no disclaimer/home page here: logging in to a set always
      // starts from HOME so that startRelay() can run right away.
      const pageState = "HOME";
      const teamState: TeamModelDto = {
        teamId: "1",
        joinCode: joinCode,
        teamName: joinCode,
        credentials: "credentials",
        email: "asd@asd.asd",
        pageState: pageState,
        relayMatch: {
          state: 'NOT STARTED',
        },
        strategyMatch: {
          state: 'NOT STARTED',
        },
      }

      localStorage.setItem(teamStateStorageKey(),
        JSON.stringify(teamState)
      );
      return Promise.resolve();
    }

    throw new Error(i18n.t('login.error.wrongid'));
  }

}


const getTeamStateFromLocal = (): TeamModelDto => {
  const teamState = readStoredTeamState();
  if (teamState === null) {
    throw new Error(i18n.t('error.unexpected'));
  }
  return teamState;
}

const addMin = (from: Date, t: number): Date => {
  return new Date(from.setMinutes(from.getMinutes() + t));
}
