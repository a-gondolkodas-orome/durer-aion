import urlcat from "urlcat";
import type { AdminCompetitionDto, AdminProblemDto, CompetitionChangeDto, CompetitionSummaryDto, CompetitionWriteResultDto, DeleteResultDto, EditorRepository, ImageUploadSettingsDto, ProblemSearchDto, ProblemSearchQuery, ProblemWriteResultDto, TeamImportResultDto } from "common-frontend";
import type { Problem } from "schemas";
import { request } from "./api-request";

// An import writes its rows one by one, so a competition's thousand teams can
// take longer than the default allows. Giving up early does not stop the
// server, and the answer it drops is the only copy of the join codes the
// import generated, so this outlasts nginx's own 60-second
// `proxy_read_timeout`: past that the codes are lost either way.
const IMPORT_TIMEOUT_MS = 90_000;

/** The routes the competition and problem editors ask, which the organisers and
 *  the teachers each have under a `root` of their own, answering the same
 *  shapes. What only one of them asks, or asks elsewhere, is in its own class. */
export abstract class RealEditorRepository implements EditorRepository {
  protected abstract readonly root: string;

  abstract getPickerCompetitions(): Promise<CompetitionSummaryDto[]>;
  abstract getStrategyGameIds(): Promise<string[]>;

  async getCompetitions(): Promise<CompetitionSummaryDto[]> {
    return await request(api => api.get<CompetitionSummaryDto[]>(`${this.root}/competitions`));
  }

  async getCompetition(competitionId: string): Promise<AdminCompetitionDto> {
    const url = urlcat(this.root, '/competitions/:competitionId', { competitionId });
    return await request(api => api.get<AdminCompetitionDto>(url));
  }

  async saveCompetition(change: CompetitionChangeDto, { dryRun }: { dryRun: boolean }): Promise<CompetitionWriteResultDto> {
    const url = urlcat(this.root, '/competitions/:competitionId', { competitionId: change.competition.id, ...(dryRun && { dryRun: 1 }) });
    return await request(api => api.put<CompetitionWriteResultDto>(url, change));
  }

  async createCompetition(change: CompetitionChangeDto, { dryRun }: { dryRun: boolean }): Promise<CompetitionWriteResultDto> {
    const url = urlcat(this.root, '/competitions', { ...(dryRun && { dryRun: 1 }) });
    return await request(api => api.post<CompetitionWriteResultDto>(url, change));
  }

  async searchProblems({ q, competition, stored, owner }: ProblemSearchQuery): Promise<ProblemSearchDto> {
    const url = urlcat(this.root, '/problems', {
      q, ...(competition !== undefined && { competition }), ...(stored !== undefined && { stored }), ...(owner !== undefined && { owner }),
    });
    return await request(api => api.get<ProblemSearchDto>(url));
  }

  async getProblem(problemId: string): Promise<AdminProblemDto> {
    const url = urlcat(this.root, '/problems/:problemId', { problemId });
    return await request(api => api.get<AdminProblemDto>(url));
  }

  async saveProblem(problem: Problem, { dryRun }: { dryRun: boolean }): Promise<ProblemWriteResultDto> {
    const url = urlcat(this.root, '/problems/:problemId', { problemId: problem.id, ...(dryRun && { dryRun: 1 }) });
    return await request(api => api.put<ProblemWriteResultDto>(url, { problem }));
  }

  async deleteCompetition(competitionId: string): Promise<DeleteResultDto> {
    const url = urlcat(this.root, '/competitions/:competitionId', { competitionId });
    return await request(api => api.delete<DeleteResultDto>(url));
  }

  async deleteProblem(problemId: string): Promise<DeleteResultDto> {
    const url = urlcat(this.root, '/problems/:problemId', { problemId });
    return await request(api => api.delete<DeleteResultDto>(url));
  }

  async getImageUploadSettings(): Promise<ImageUploadSettingsDto> {
    return await request(api => api.get<ImageUploadSettingsDto>(`${this.root}/images`));
  }

  async uploadImage(file: File): Promise<string> {
    const body = new FormData();
    body.append('file', file);
    return (await request(api => api.post<{ url: string }>(`${this.root}/images`, body))).url;
  }

  /** Imports `file` at `path` under the root, which is not the same for both. */
  protected async importTeamsAt(path: string, file: File): Promise<TeamImportResultDto> {
    const body = new FormData();
    body.append('file', file);
    // Giving up does not stop the server, so some teams may be in.
    // t('error.importTimedOut')
    return await request(api => api.put<TeamImportResultDto>(`${this.root}${path}`, body),
      { timeoutMs: IMPORT_TIMEOUT_MS, timedOutKey: 'error.importTimedOut' });
  }
}
