// A team's progress through one of its two matches (relay, strategy). Each team
// gets one attempt per match: `allowedToStart` in the backend's
// server/team_manage.ts refuses a second start once it is IN PROGRESS or
// FINISHED, and only an admin reset takes it back to NOT STARTED.

export interface NotStartedMatchStatus {
  state: 'NOT STARTED';
}

/// A match the team can still play. Online, this and FINISHED below are read
/// off the match's own state each time a team is served (the backend's
/// server/match_status.ts) rather than stored: `endAt` is the match's `G.end`,
/// which an admin's "add minutes" moves. The offline apps build both from what
/// their local match reports (their client-repository.ts).
export interface InProgressMatchStatus {
  state: 'IN PROGRESS';
  startAt: Date;
  endAt: Date;
  matchID: string;
}

/// A match whose game has ended, or whose time is up. `score` is the match's
/// `G.points` and the results are summarised from the same state, so an answer
/// the game still judges just past the end counts when it lands. FINISHED also
/// decides navigation: the team may not start this match again and may go back
/// home.
///
/// Online, `endAt` is when the match actually ended (`G.finishedAt`), or its
/// `G.end` if it ran out of time.
///
/// `relayResults` and `strategyResults` are for the home page: the first on a
/// relay match, the second on a strategy match. `ChooserItem` in common-frontend
/// says when a finished match has neither.
export interface FinishedMatchStatus {
  state: 'FINISHED';
  startAt: Date;
  endAt: Date;
  matchID: string;
  score: number;
  relayResults?: RelayProblemResult[];
  strategyResults?: LiveGameResult[];
}

/// One relay problem as the match ended: `trySeconds` has one entry per
/// answer given, how long that try took, so an empty list means the team never
/// answered it. `points` is 0 unless an answer was right.
export interface RelayProblemResult {
  maxPoints: number;
  points: number;
  trySeconds: number[];
}

/// How one live (not practice) strategy game ended, from the team's side. A
/// game the time ran out in has no result: it scores nothing either way, and
/// whether one was under way at the buzzer is the move log's to say.
export type LiveGameResult = 'won' | 'lost';

/** The most minutes the organisers add to, or take from, a running match in
 *  one go: a week, far past any real extension, and well inside what a `Date`
 *  can hold. The server refuses more, and the admin form does not send it. */
export const MAX_ADDED_MINUTES = 7 * 24 * 60;

export type MatchStatus = NotStartedMatchStatus | InProgressMatchStatus | FinishedMatchStatus;

/// Every screen a team can be on. The list is here, not just the type, because
/// the frontends validate stored team state against it.
export const PAGE_STATES = ['DISCLAIMER', 'HOME', 'RELAY', 'STRATEGY'] as const;
export type PageState = typeof PAGE_STATES[number];

export function isPageState(value: unknown): value is PageState {
  return PAGE_STATES.some(it => it === value);
}

/// A match's page shares its name with the match's game type, which
/// `allowedToStart` in the backend relies on when it compares the two.
export type GameType = Extract<PageState, 'RELAY' | 'STRATEGY'>;

export class TeamModel {
  public teamId!: string;
  public joinCode!: string;
  public teamName!: string;
  public credentials!: string;
  public email!: string;

  /// Which screen the team sees. DISCLAIMER until it accepts the rules, then
  /// HOME; starting a match moves it to that match's page, and it stays there
  /// after the match finishes until the team goes home, which the server
  /// refuses while either match is IN PROGRESS.
  public pageState!: PageState;

  public relayMatch!: MatchStatus;
  public strategyMatch!: MatchStatus;

  public other!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}
