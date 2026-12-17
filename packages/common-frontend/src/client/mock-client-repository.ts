import type { AdminClientRepository, ClientRepository } from "./api-repository-interface";
import type { Problem } from "schemas";
import type { AdminCompetitionDto, CompetitionChangeDto, AdminProblemDto, ProblemSearchDto, DeleteResultDto, ProblemWriteResultDto, BundleImportResultDto, ImageUploadSettingsDto, CompetitionSummaryDto, CompetitionWriteResultDto, MatchStateDto, TeacherAccountDto, TeacherLinkDto, TeamImportResultDto, TeamModelDto } from "./dto/TeamStateDto";

// Tests only: the package entry does not export this, so it stays out of the
// build the apps bundle.

const inAMinute = (): Date => new Date(Date.now() + 60_000);

// What `GET /team/me` answers, keyed by join code: no `teamId`, `joinCode` or
// `email`, which only the admin routes serve.
const teamsByJoinCode: Record<string, () => TeamModelDto> = {
  // A team in the middle of a relay match.
  "2": () => ({
    teamName: "TEAM 2",
    credentials: "credentials",
    pageState: "RELAY",
    relayMatch: {
      state: "IN PROGRESS",
      startAt: new Date(),
      endAt: inAMinute(),
      matchID: "1",
    },
    strategyMatch: {
      state: "NOT STARTED",
    },
  }),
};

export class MockClientRepository implements ClientRepository, AdminClientRepository {
  version = "MOCK" as const;
  // The join code last logged in with.
  private session: string | null = null;

  private requireSession(): string {
    if (this.session === null) {
      throw new Error("NOT LOGGED IN");
    }
    return this.session;
  }
  startRelay(): Promise<void> {
    this.requireSession();
    return Promise.resolve();
  }
  startStrategy(): Promise<void> {
    this.requireSession();
    return Promise.resolve();
  }
  toHome(): Promise<void> {
    this.requireSession();
    return Promise.resolve();
  }
  viewStrategy(): Promise<void> {
    this.requireSession();
    return Promise.resolve();
  }
  logout(): Promise<void> {
    this.session = null;
    return Promise.resolve();
  }
  getTeamState(): Promise<TeamModelDto | null> {
    return Promise.resolve(this.session === null ? null : teamsByJoinCode[this.session]());
  }
  joinWithCode(code: string): Promise<void> {
    if (!(code in teamsByJoinCode)) {
      throw new Error("BAD CODE");
    }
    this.session = code;
    return Promise.resolve();
  }
  getAll(): Promise<TeamModelDto[]> {
    return Promise.resolve([]);
  }
  getMatchState(_matchId: string): Promise<MatchStateDto> {
    throw Error("NOT call this");
  }
  getMatchLogs(_matchId: string): Promise<MatchStateDto> {
    throw Error("NOT call this");
  }
  resetRelay(_teamId: string): Promise<TeamModelDto> {
    throw Error("NOT call this");
  }
  resetStrategy(_teamId: string): Promise<TeamModelDto> {
    throw Error("NOT call this");
  }
  setStartWindow(_teamId: string, _window: { opensAt: string | null, closesAt: string | null }): Promise<TeamModelDto> {
    throw Error("NOT call this");
  }
  addMinutes(_matchId: string, _minutes: number): Promise<string> {
    return Promise.resolve("OK");
  }
  getCompetitions(): Promise<CompetitionSummaryDto[]> {
    return Promise.resolve([]);
  }
  getPickerCompetitions(): Promise<CompetitionSummaryDto[]> {
    return this.getCompetitions();
  }
  getCompetition(_competitionId: string): Promise<AdminCompetitionDto> {
    throw Error("NOT call this");
  }
  saveCompetition(_change: CompetitionChangeDto, _options: { dryRun: boolean }): Promise<CompetitionWriteResultDto> {
    throw Error("NOT call this");
  }
  createCompetition(_change: CompetitionChangeDto, _options: { dryRun: boolean }): Promise<CompetitionWriteResultDto> {
    throw Error("NOT call this");
  }
  getStrategyGameIds(): Promise<string[]> {
    return Promise.resolve([]);
  }
  searchProblems(_query: { q: string, competition?: string, stored?: 'database' | 'code' }): Promise<ProblemSearchDto> {
    return Promise.resolve({ problems: [], truncated: false });
  }
  getProblem(_problemId: string): Promise<AdminProblemDto> {
    throw Error("NOT call this");
  }
  saveProblem(_problem: Problem, _options: { dryRun: boolean }): Promise<ProblemWriteResultDto> {
    throw Error("NOT call this");
  }
  deleteCompetition(_competitionId: string): Promise<DeleteResultDto> {
    throw Error("NOT call this");
  }
  deleteProblem(_problemId: string): Promise<DeleteResultDto> {
    throw Error("NOT call this");
  }
  importTeams(_file: File): Promise<TeamImportResultDto> {
    throw Error("NOT call this");
  }
  getImageUploadSettings(): Promise<ImageUploadSettingsDto> {
    throw Error("NOT call this");
  }
  uploadImage(_file: File): Promise<string> {
    throw Error("NOT call this");
  }
  importCompetitions(_bundle: unknown, _options: { dryRun: boolean }): Promise<BundleImportResultDto> {
    throw Error("NOT call this");
  }
  exportCompetitions(): Promise<object> {
    throw Error("NOT call this");
  }
  // As a server without the teacher accounts answers.
  getTeachers(): Promise<TeacherAccountDto[] | null> {
    return Promise.resolve(null);
  }
  issueTeacher(_teacher: { name: string }): Promise<TeacherLinkDto> {
    throw Error("NOT call this");
  }
  rotateTeacher(_teacherId: string): Promise<TeacherLinkDto> {
    throw Error("NOT call this");
  }
  revokeTeacher(_teacherId: string): Promise<TeacherAccountDto> {
    throw Error("NOT call this");
  }
}
