import type { Problem } from "schemas";
import type { AdminCompetitionDto, CompetitionChangeDto, AdminProblemDto, DeleteResultDto, OwnProblemDto, ProblemOwnerDto, ProblemSearchDto, ProblemWriteResultDto, BundleImportResultDto, ImageUploadSettingsDto, CompetitionSummaryDto, CompetitionWriteResultDto, MatchStateDto, PracticeLinkDto, TeacherAccountDto, TeacherDto, TeacherLinkDto, TeamImportResultDto, TeamModelDto } from "./dto/TeamStateDto";
import type { RelayEndReport } from 'game';

// The session is the repository's to keep, not the caller's: online it is an
// HttpOnly cookie the server set on `joinWithCode` (issue #89), which no script
// can read, so nothing here takes or returns the team's id.
export interface ClientRepository {
  version: "MOCK" | "OFFLINE" | "ONLINE"
  /** The logged-in team, or null when there is no session. */
  getTeamState(): Promise<TeamModelDto | null>;
  joinWithCode(
    code: string,
  ): Promise<void>
  logout(): Promise<void>
  startRelay(): Promise<void>
  startStrategy(): Promise<void>
  toHome(): Promise<void>
  /** Back to the finished strategy match, to look at the board as it ended. */
  viewStrategy(): Promise<void>
  // The end report of a relay whose time ran out with no move to end it: the
  // game ends a match past its time only on a move arriving after the grace
  // for late answers, and a team waiting at the buzzer sends none. Locally the
  // score toHome() records comes from the end report, so the board hands it
  // over itself. A round can then report its end again: the board's after a
  // reload, the game's own if a late ruling ends it. Only the local apps have
  // one: online the server keeps the score from the match state.
  keepRelayEnd?(report: RelayEndReport): void;

}

/// What the competition and problem editors ask: the organisers' routes on
/// the admin page, a teacher's own under `/teacher` on theirs (#573), which
/// answer the same shapes for that teacher's rows alone.
export interface EditorRepository {
  getCompetitions(): Promise<CompetitionSummaryDto[]>
  /** The competitions the relay editor's picker filters by: every one for the
   *  organisers; a teacher's own and the organisers', marked `byOrganisers`,
   *  whose problems the teacher sees too. */
  getPickerCompetitions(): Promise<CompetitionSummaryDto[]>
  /** One competition with its relay's problems, answers included. */
  getCompetition(competitionId: string): Promise<AdminCompetitionDto>
  /** Replaces a competition with `competition`, writing with it the new
   *  `problems` its relay brings, or, with `dryRun`, only says what that would
   *  do. Of one held in code only the start window changes. */
  saveCompetition(change: CompetitionChangeDto, options: { dryRun: boolean }): Promise<CompetitionWriteResultDto>
  /** Creates `competition` in the database, its id a fresh one, with the new
   *  `problems` its relay brings, or, with `dryRun`, only says what that
   *  would do. */
  createCompetition(change: CompetitionChangeDto, options: { dryRun: boolean }): Promise<CompetitionWriteResultDto>
  /** Every strategy game a competition can name. */
  getStrategyGameIds(): Promise<string[]>
  /** The problems whose id or text holds `q`, given `competition` which its
   *  relay uses, given `stored` only those the database or the code holds,
   *  and, for a teacher, given `owner` only theirs or the organisers': what
   *  the relay editor's picker offers. */
  searchProblems(query: ProblemSearchQuery): Promise<ProblemSearchDto>
  /** One problem as stored, answer included, with its uses and its lock. */
  getProblem(problemId: string): Promise<AdminProblemDto>
  /** Replaces a problem held in the database with `problem`, or, with
   *  `dryRun`, only says what that would do. */
  saveProblem(problem: Problem, options: { dryRun: boolean }): Promise<ProblemWriteResultDto>
  /** Deletes a database competition no team is imported into. */
  deleteCompetition(competitionId: string): Promise<DeleteResultDto>
  /** Deletes a database problem no relay uses. */
  deleteProblem(problemId: string): Promise<DeleteResultDto>
  /** Whether the server takes image uploads. */
  getImageUploadSettings(): Promise<ImageUploadSettingsDto>
  /** Uploads an image for a problem and answers the URL it is served at.
   *  Nothing is saved to a problem. */
  uploadImage(file: File): Promise<string>
}

export interface ProblemSearchQuery {
  q: string;
  competition?: string;
  stored?: 'database' | 'code';
  owner?: ProblemOwnerDto;
}

/// The organisers' routes, which only the online app has: the local apps have
/// no server to ask and nothing to administer, so they implement only
/// `ClientRepository`, and the admin page renders only where this is provided.
export interface AdminClientRepository extends EditorRepository {
  getAll(): Promise<TeamModelDto[]>
  getMatchState(matchId: string): Promise<MatchStateDto>
  getMatchLogs(matchId: string): Promise<MatchStateDto>
  resetRelay(teamId: string): Promise<TeamModelDto>
  resetStrategy(teamId: string): Promise<TeamModelDto>
  /** Gives the team a start window of its own, in place of its competition's;
   *  a null `opensAt` takes it away. */
  setStartWindow(teamId: string, window: { opensAt: string | null, closesAt: string | null }): Promise<TeamModelDto>
  addMinutes(matchId: string, minutes: number): Promise<string>
  importTeams(file: File): Promise<TeamImportResultDto>
  /** Writes a bundle's competitions and problems to the database, all or
   *  none, or, with `dryRun`, only says what that would do. The bundle is sent
   *  as it was read from its file, but for the start windows set on review. */
  importCompetitions(bundle: unknown, options: { dryRun: boolean }): Promise<BundleImportResultDto>
  /** The bundle of every competition and problem the database holds: what
   *  `importCompetitions` takes, kept as the server sent it. */
  exportCompetitions(): Promise<object>
  /** Every teacher account, revoked ones included; null where the server
   *  runs without them (`TEACHER_ACCOUNTS`). */
  getTeachers(): Promise<TeacherAccountDto[] | null>
  /** A new teacher, with their link's token, shown this once. */
  issueTeacher(teacher: { name: string }): Promise<TeacherLinkDto>
  /** A new token for the teacher, which ends the old link and its sessions. */
  rotateTeacher(teacherId: string): Promise<TeacherLinkDto>
  /** Ends the teacher's account and sessions for good. */
  revokeTeacher(teacherId: string): Promise<TeacherAccountDto>
}

/// A teacher's own routes, under `/teacher` (#573): their login, and the
/// editors' routes for their own competitions and problems.
export interface TeacherClientRepository extends EditorRepository {
  /** The logged-in teacher, or null when there is no session. */
  getTeacher(): Promise<TeacherDto | null>
  /** Trades the link's token for the session cookie. */
  login(token: string): Promise<TeacherDto>
  logout(): Promise<void>
  /** The problem the teacher uses in place of `copyOf`: their own as it is,
   *  an organisers' one as their copy of it, made now if need be. */
  ownProblem(copyOf: string): Promise<OwnProblemDto>
  /** Creates `problem` as the teacher's, its id a fresh one, in no relay yet,
   *  or, with `dryRun`, only says what that would do. */
  createProblem(problem: Problem, options: { dryRun: boolean }): Promise<ProblemWriteResultDto>
  /** The teams of the teacher's own competitions, with their join codes and
   *  without their match credentials. */
  getTeams(): Promise<TeamModelDto[]>
  /** Imports a TSV of teams into the teacher's own competitions: a new team's
   *  ID, join code and credentials are the server's to make. */
  importTeams(file: File): Promise<TeamImportResultDto>
  /** The practice link of a competition of the teacher's. */
  getPracticeLink(competitionId: string): Promise<PracticeLinkDto>
  /** Turns practice on; already on, it keeps the link it has. */
  turnPracticeOn(competitionId: string): Promise<PracticeLinkDto>
  /** Turns practice off, which ends its link for good. */
  turnPracticeOff(competitionId: string): Promise<PracticeLinkDto>
}
