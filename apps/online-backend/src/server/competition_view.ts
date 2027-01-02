import { strategyGames } from 'game/strategy';
import type { CompetitionConfig, CompetitionId, CompetitionMetadata, Problem, ProblemId, StartWindow } from 'schemas';

// What the admin page is served of competitions: the Versenyek tab's row of
// each, and one competition whole, answers included, for its own page.

/** Where a competition or problem is served from. An id both hold is served
 *  from the database (`openContentSources`): a copy identical to the code's
 *  counts as held there, one that differs is marked, as it overrides it. An
 *  archived one is served from the code alone, and is read-only. */
export type StoredIn = 'archive' | 'code' | 'database' | 'database-overriding-code';

/** One row of the Versenyek tab: a competition's id and metadata, nothing of
 *  its problems, and its start window — the one in force, and the one its
 *  config gives, which the admin page's replaces — and whether it is held in
 *  the code or in the database. */
export interface CompetitionSummary {
  id: CompetitionId;
  metadata: CompetitionMetadata;
  startWindow: StartWindow | null;
  configStartWindow: StartWindow | null;
  storedIn: StoredIn;
}

export function competitionSummary(
  { id, metadata, startWindow }: CompetitionConfig,
  windows: ReadonlyMap<CompetitionId, StartWindow>,
  storedIn: StoredIn,
): CompetitionSummary {
  return {
    id, metadata,
    startWindow: windows.get(id) ?? startWindow ?? null,
    configStartWindow: startWindow ?? null,
    storedIn,
  };
}

/** One place a relay uses a problem: what a fix to the problem reaches. */
export interface ProblemUse {
  competitionId: CompetitionId;
  metadata: CompetitionMetadata;
  /** 1-based, in play order. */
  position: number;
  points: number;
}

/** Every use of each problem by the relays of `competitions`, in their
 *  order; a relay using a problem twice is two uses. */
export function problemUses(competitions: readonly CompetitionConfig[]): Map<ProblemId, ProblemUse[]> {
  const uses = new Map<ProblemId, ProblemUse[]>();
  for (const { id, metadata, relay } of competitions) {
    relay?.problems.forEach(({ problemId, points }, index) => {
      uses.set(problemId, [...uses.get(problemId) ?? [], { competitionId: id, metadata, position: index + 1, points }]);
    });
  }
  return uses;
}

/** One problem of the relay, in play order. */
export interface AdminRelayProblem {
  problem: Problem;
  points: number;
  storedIn: StoredIn;
  /** Every use of the problem, this one included. */
  uses: ProblemUse[];
}

/** A competition as its admin page shows it: answers included, which no team
 *  is ever served. */
export interface AdminCompetitionView extends CompetitionSummary {
  competition: CompetitionConfig;
  relayProblems: AdminRelayProblem[];
  /** Every strategy game a competition can name: what the edit form offers. */
  strategyGameIds: string[];
  /** How many teams of it have started a match, which an edit warns about
   *  (`startedWarnings`). */
  startedTeams: number;
  /** The code's copy, where the database holds one of the same id, which is
   *  the one served: the same or not. Told to the organisers only. */
  inCode?: CompetitionConfig;
}

export function adminCompetitionView(
  summary: CompetitionSummary,
  competition: CompetitionConfig,
  problems: ReadonlyMap<ProblemId, Problem>,
  problemsStoredIn: ReadonlyMap<ProblemId, StoredIn>,
  uses: ReadonlyMap<ProblemId, ProblemUse[]>,
  startedTeams: number,
): AdminCompetitionView {
  return {
    ...summary,
    competition,
    startedTeams,
    strategyGameIds: Object.keys(strategyGames),
    relayProblems: (competition.relay?.problems ?? []).map(({ problemId, points }) => {
      // The source validates a competition as it reads it, and the validator
      // refuses a relay referring to a problem no one holds.
      const problem = problems.get(problemId);
      if (problem === undefined) throw new Error(`The relay refers to the problem ${problemId}, which does not exist`);
      return {
        problem, points,
        storedIn: problemsStoredIn.get(problemId) ?? 'database',
        uses: uses.get(problemId) ?? [],
      };
    }),
  };
}
