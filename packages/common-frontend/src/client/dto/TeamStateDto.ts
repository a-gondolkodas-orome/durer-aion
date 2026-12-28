import type { Ctx } from "boardgame.io";
import type { GameStateMixin, MyGameState as RelayGameState, RelayJudgeProblem } from "game";
import type { CompetitionConfig, CompetitionMetadata, MatchStatus, PageState, Problem, PublicCompetition, StartWindow } from "schemas";
import { I18nError } from "../utils/i18n-error";

export { isPageState, type PageState } from "schemas";

/// `teamId`, `joinCode` and `email` are optional because only the
/// authenticated admin routes serve them: `GET /team/me` answers a team with
/// everything but its secrets, so no component the team sees may depend on
/// these three. `teamId` is among them because the GUID *is* the session
/// cookie's value — see `server/team_view.ts` in the backend.
export interface TeamModelDto {
  teamId?: string;
  joinCode?: string;
  teamName: string;
  /// Served by the admin routes only.
  competitionId?: string;
  /// Served to the team, by the online round and the dry run alike; null for
  /// a competition the online round's server no longer has.
  competition?: PublicCompetition | null;
  /// When the team may start its matches, its own window or its competition's;
  /// null for any time. The local apps serve none, and have no window.
  startWindow?: StartWindow | null;
  /// The team's own window, in place of its competition's, which the admin
  /// routes serve as the row holds it.
  startOpensAt?: string | null;
  startClosesAt?: string | null;
  credentials: string;
  email?: string;
  pageState: PageState
  relayMatch: MatchStatus;
  strategyMatch: MatchStatus;
}

/// The GUID of a team an admin page is acting on. Optional on the DTO because
/// the team's own state leaves it out, but every row the authenticated admin
/// routes serve carries it — so its absence here is a bug, not a case to
/// render around, and the surrounding handlers report the throw.
export function adminTeamId(team: TeamModelDto): string {
  if (team.teamId === undefined) {
    // t('error.missingTeamId')
    throw new I18nError('error.missingTeamId', { params: { teamName: team.teamName } });
  }
  return team.teamId;
}

/// A competition teams can be imported into, as `GET /team/admin/competitions`
/// serves it.
export interface CompetitionSummaryDto {
  id: string;
  metadata: CompetitionMetadata;
  /// Whether the organisers wrote it, not a teacher (#573): on the admin
  /// list alone.
  byOrganisers?: boolean;
  /// The token of its practice link, null while practice is off (#573): on a
  /// teacher's list alone.
  practiceToken?: string | null;
  /// The start window in force: the one set on the admin page, else the one
  /// the competition's config gives; null for any time.
  startWindow?: StartWindow | null;
  /// The one the competition's config gives, which a window set on the admin
  /// page replaces.
  configStartWindow?: StartWindow | null;
  /// Where the competition is served from. The database's copy of an id the code holds too is the one
  /// served, and is marked as overriding the code's if it differs.
  storedIn: StoredInDto;
}

/// Where a competition or problem is served from (`CompetitionSummaryDto`).
export type StoredInDto = 'code' | 'database' | 'database-overriding-code';

/// One place a relay uses a problem: what a fix to the problem reaches.
export interface ProblemUseDto {
  competitionId: string;
  metadata: CompetitionMetadata;
  /// 1-based, in play order.
  position: number;
  points: number;
}

/// One competition whole, as `GET /team/admin/competitions/:id` serves it: its
/// row of the list, its config, and its relay's problems in play order,
/// answers included.
export interface AdminCompetitionDto extends CompetitionSummaryDto {
  competition: CompetitionConfig;
  relayProblems: {
    problem: Problem;
    points: number;
    storedIn: StoredInDto;
    /// Every use of the problem, this competition's included.
    uses: ProblemUseDto[];
  }[];
  /// Every strategy game a competition can name: what the edit form offers.
  strategyGameIds: string[];
  /// How many teams of it have started a match, which an edit warns about.
  startedTeams: number;
  /// The code's copy, where the database holds one of the same id, which is
  /// the one served: the same or not. On the organisers' page alone.
  inCode?: CompetitionConfig;
  /// Who wrote it, null for the organisers: on the organisers' page alone.
  createdBy?: string | null;
  /// The name `createdBy` stands for, where the server knows it.
  author?: string;
}

/// The body of `PUT /team/admin/competitions/:id`: the competition whole, and
/// the new problems its relay brings, which nothing holds yet.
export interface CompetitionChangeDto {
  competition: CompetitionConfig;
  problems: Problem[];
}

/// What `PUT /team/admin/competitions/:id` answers, with `?dryRun=1` too:
/// whether the competition was written, and if not, why, one Hungarian line
/// each. `startedTeams` is how many teams of it have started a match, which
/// the warnings follow.
export interface CompetitionWriteResultDto {
  written: boolean;
  errors: string[];
  warnings: string[];
  startedTeams: number;
}

/// One problem as `GET /team/admin/problems/:id` serves it, for its editor:
/// as stored, every use a relay makes of it, and how many teams of the
/// competitions using it have started a match, which an edit warns about.
export interface AdminProblemDto {
  problem: Problem;
  storedIn: StoredInDto;
  /// The code's copy, where the database holds one of the same id, which is
  /// the one served: the same or not. Served to the organisers only.
  inCode?: Problem;
  uses: ProblemUseDto[];
  startedTeams: number;
  /// Whose it is, served to a teacher only: one of the organisers' is theirs
  /// to read, and to use as their own copy (`OwnProblemDto`).
  owner?: ProblemOwnerDto;
}

/// Whose a problem is, as a teacher sees it (#573).
export type ProblemOwnerDto = 'own' | 'organisers';

/// What `GET /team/admin/problems` answers, for the relay editor's picker:
/// the problems that match, the database's and the code's, at most 50, `truncated` saying
/// whether more do.
export interface ProblemSearchDto {
  problems: AdminProblemSearchResultDto[];
  truncated: boolean;
}

export interface AdminProblemSearchResultDto {
  problem: Problem;
  storedIn: StoredInDto;
  uses: ProblemUseDto[];
  /// Served to a teacher only, as on `AdminProblemDto`.
  owner?: ProblemOwnerDto;
}

/// What `POST /teacher/problems/own` answers: the problem a teacher uses in
/// place of the one asked for, their own as it is or their copy of an
/// organisers' one, or why there is none, in Hungarian.
export interface OwnProblemDto {
  problem?: Problem;
  created: boolean;
  errors: string[];
}

/// A logged-in teacher, as `/teacher/me` answers.
export interface TeacherDto {
  id: string;
  name: string;
}

/// A teacher's competition's practice link: its token, null while practice is off.
export interface PracticeLinkDto {
  token: string | null;
}

/// What a practice link opens, answers included, for the browser to judge.
export interface PracticeSetDto {
  competition: PublicCompetition;
  problems: RelayJudgeProblem[];
}

/// A teacher as the organisers' Tanárok tab lists one.
export interface TeacherAccountDto {
  id: string;
  name: string;
  revoked: boolean;
  /** The day they last opened their own pages, `YYYY-MM-DD`; null for never. */
  lastUsedOn: string | null;
  createdAt: string;
}

/// A teacher with the token of their link, which the server answers once:
/// on issuing the account and on rotating it.
export interface TeacherLinkDto {
  teacher: TeacherAccountDto;
  token: string;
}

/// What `PUT /team/admin/problems/:id` answers, with `?dryRun=1` too, as
/// `CompetitionWriteResultDto` does; `uses` is what the change reaches.
export interface ProblemWriteResultDto {
  written: boolean;
  errors: string[];
  warnings: string[];
  startedTeams: number;
  uses: ProblemUseDto[];
}

/// What `DELETE /team/admin/competitions/:id` or `…/problems/:id` did:
/// deleted or not, and why not, in Hungarian.
export interface DeleteResultDto {
  deleted: boolean;
  errors: string[];
}

/// What an import does with one id of a bundle: creates it, leaves the
/// database's copy as it is, or overwrites `before`, the database's copy.
/// `startedTeams` is how many teams that copy reaches have started a match.
export interface BundleEntryDto<T> {
  id: string;
  status: 'new' | 'same' | 'changed';
  before?: T;
  startedTeams: number;
}

/// What `POST /team/admin/competitions/import` answers, with `?dryRun=1` too:
/// every competition and problem of the bundle written, or none, with
/// `errors` saying why, one Hungarian line each, and what the import does
/// with each id, in id order. The entries are empty for a bundle refused
/// before the database is read.
export interface BundleImportResultDto {
  written: boolean;
  errors: string[];
  warnings: string[];
  competitions: BundleEntryDto<CompetitionConfig>[];
  problems: BundleEntryDto<Problem>[];
}

/// What `GET /team/admin/images` answers: whether the server takes image
/// uploads.
export interface ImageUploadSettingsDto {
  enabled: boolean;
}

/// What `PUT /team/admin/import` answers: the import goes row by row, so some
/// rows can land while others fail. `logs` holds one Hungarian line per
/// problem, `sev` and `value` index-aligned.
export interface TeamImportResultDto {
  successful: number;
  /// Rows naming a team that is already there: re-running a grown list is how
  /// late teams are added, and a corrected one how a bad import is fixed.
  existing: number;
  /// Of those, the teams the file changed: its values win.
  updated: number;
  failed: number;
  /// The teams that landed, in the import's column order, with the generated
  /// id, join code and credentials filled in.
  export_table: string[][];
  logs: {
    sev: ('warn' | 'error')[];
    value: string[];
  };
}

/// One admin endpoint serves both kinds of match, and the payload carries no
/// discriminant of its own: a relay match's G is the relay game state, a
/// strategy match's is whatever the game defines plus gameWrapper's mixin — of
/// which only the mixin half is common to every strategy game. A reader tells
/// the two apart by a field only one of them has.
export interface MatchStateDto {
  G: RelayGameState | GameStateMixin;
  ctx:	Ctx;
  deltalog:	MatchStateLogDto[];
}

export interface MatchStateLogDto {
  action: 'MAKE_MOVE' | 'GAME_EVENT' | 'UNDO' | 'REDO';
  _stateID:	number;
  turn:	number;
  phase: string;
  redact: boolean;
  automatic: boolean;
}

export type { FinishedMatchStatus, InProgressMatchStatus, LiveGameResult, MatchStatus, NotStartedMatchStatus, RelayProblemResult } from "schemas";
