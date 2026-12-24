import urlcat from "urlcat";
import { I18nError } from "common-frontend/core";
import type { AdminCompetitionDto, AdminProblemDto, CompetitionChangeDto, CompetitionSummaryDto, CompetitionWriteResultDto, DeleteResultDto, ImageUploadSettingsDto, OwnProblemDto, PracticeLinkDto, PracticeSetDto, ProblemSearchDto, ProblemSearchQuery, ProblemWriteResultDto, TeacherClientRepository, TeacherDto, TeamImportResultDto, TeamModelDto } from "common-frontend";
import type { Problem } from "schemas";
import { IMPORT_TIMEOUT_MS, request } from "./client-repository";

/** A teacher's routes, under `/teacher` (#573): the session cookie says which
 *  teacher, and the server answers their own rows alone, in the shapes the
 *  organisers' routes do, so the same editors read them. */
export class RealTeacherRepository implements TeacherClientRepository {
  async getTeacher(): Promise<TeacherDto | null> {
    try {
      return await request(api => api.get<TeacherDto>('/teacher/me'));
    } catch (e: unknown) {
      if (e instanceof I18nError && e.code === 'NOT_LOGGED_IN') return null;
      throw e;
    }
  }

  // The token goes in the body, never in the URL: it is the teacher's login secret.
  async login(token: string): Promise<TeacherDto> {
    return await request(api => api.post<TeacherDto>('/teacher/login', { token }));
  }

  async logout(): Promise<void> {
    // The empty body is what makes it JSON, which the server requires.
    await request(api => api.post('/teacher/logout', {}));
  }

  async ownProblem(copyOf: string): Promise<OwnProblemDto> {
    return await request(api => api.post<OwnProblemDto>('/teacher/problems/own', { copyOf }));
  }

  async getCompetitions(): Promise<CompetitionSummaryDto[]> {
    return await request(api => api.get<CompetitionSummaryDto[]>('/teacher/competitions'));
  }

  async getPickerCompetitions(): Promise<CompetitionSummaryDto[]> {
    return await request(api => api.get<CompetitionSummaryDto[]>('/teacher/picker-competitions'));
  }

  async getCompetition(competitionId: string): Promise<AdminCompetitionDto> {
    const url = urlcat('/teacher/competitions/:competitionId', { competitionId });
    return await request(api => api.get<AdminCompetitionDto>(url));
  }

  async saveCompetition(change: CompetitionChangeDto, { dryRun }: { dryRun: boolean }): Promise<CompetitionWriteResultDto> {
    const url = urlcat('/teacher/competitions/:competitionId', { competitionId: change.competition.id, ...(dryRun && { dryRun: 1 }) });
    return await request(api => api.put<CompetitionWriteResultDto>(url, change));
  }

  async createCompetition(change: CompetitionChangeDto, { dryRun }: { dryRun: boolean }): Promise<CompetitionWriteResultDto> {
    const url = urlcat('/teacher/competitions', { ...(dryRun && { dryRun: 1 }) });
    return await request(api => api.post<CompetitionWriteResultDto>(url, change));
  }

  // A teacher's competition is a relay alone, so it names no game.
  getStrategyGameIds(): Promise<string[]> {
    return Promise.resolve([]);
  }

  // `stored` is the organisers' filter: a teacher narrows by `owner`.
  async searchProblems({ q, competition, owner }: ProblemSearchQuery): Promise<ProblemSearchDto> {
    const url = urlcat('/teacher/problems', {
      q, ...(competition !== undefined && { competition }), ...(owner !== undefined && { owner }),
    });
    return await request(api => api.get<ProblemSearchDto>(url));
  }

  async getProblem(problemId: string): Promise<AdminProblemDto> {
    const url = urlcat('/teacher/problems/:problemId', { problemId });
    return await request(api => api.get<AdminProblemDto>(url));
  }

  async createProblem(problem: Problem, { dryRun }: { dryRun: boolean }): Promise<ProblemWriteResultDto> {
    const url = urlcat('/teacher/problems', { ...(dryRun && { dryRun: 1 }) });
    return await request(api => api.post<ProblemWriteResultDto>(url, { problem }));
  }

  async saveProblem(problem: Problem, { dryRun }: { dryRun: boolean }): Promise<ProblemWriteResultDto> {
    const url = urlcat('/teacher/problems/:problemId', { problemId: problem.id, ...(dryRun && { dryRun: 1 }) });
    return await request(api => api.put<ProblemWriteResultDto>(url, { problem }));
  }

  async deleteCompetition(competitionId: string): Promise<DeleteResultDto> {
    const url = urlcat('/teacher/competitions/:competitionId', { competitionId });
    return await request(api => api.delete<DeleteResultDto>(url));
  }

  async deleteProblem(problemId: string): Promise<DeleteResultDto> {
    const url = urlcat('/teacher/problems/:problemId', { problemId });
    return await request(api => api.delete<DeleteResultDto>(url));
  }

  async getImageUploadSettings(): Promise<ImageUploadSettingsDto> {
    return await request(api => api.get<ImageUploadSettingsDto>('/teacher/images'));
  }

  // Into the teacher's own folder, under a daily limit of their own (editing.ts).
  async uploadImage(file: File): Promise<string> {
    const body = new FormData();
    body.append('file', file);
    return (await request(api => api.post<{ url: string }>('/teacher/images', body))).url;
  }

  // Without the match credentials, which only the team's own browser needs.
  async getTeams(): Promise<TeamModelDto[]> {
    return await request(api => api.get<TeamModelDto[]>('/teacher/teams'));
  }

  // Into the teacher's own competitions, with identifiers the server makes (teams.ts).
  async importTeams(file: File): Promise<TeamImportResultDto> {
    const body = new FormData();
    body.append('file', file);
    // Giving up does not stop the server, so some teams may be in.
    // t('error.importTimedOut')
    return await request(api => api.put<TeamImportResultDto>('/teacher/teams/import', body),
      { timeoutMs: IMPORT_TIMEOUT_MS, timedOutKey: 'error.importTimedOut' });
  }

  async getPracticeLink(competitionId: string): Promise<PracticeLinkDto> {
    return await request(api => api.get<PracticeLinkDto>(practiceLinkUrl(competitionId)));
  }

  async turnPracticeOn(competitionId: string): Promise<PracticeLinkDto> {
    return await request(api => api.put<PracticeLinkDto>(practiceLinkUrl(competitionId)));
  }

  async turnPracticeOff(competitionId: string): Promise<PracticeLinkDto> {
    return await request(api => api.delete<PracticeLinkDto>(practiceLinkUrl(competitionId)));
  }
}

const practiceLinkUrl = (competitionId: string) =>
  urlcat('/teacher/competitions/:competitionId/practice-link', { competitionId });

/** The set a practice link opens, which asks for no session. */
export async function getPracticeSet(token: string): Promise<PracticeSetDto> {
  return await request(api => api.get<PracticeSetDto>(urlcat('/teacher/practice/:token', { token })));
}
