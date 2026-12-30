import urlcat from "urlcat";
import { I18nError } from "common-frontend/core";
import type { CompetitionSummaryDto, OwnProblemDto, PracticeLinkDto, PracticeSetDto, ProblemWriteResultDto, TeacherClientRepository, TeacherDto, TeamImportResultDto, TeamModelDto } from "common-frontend";
import type { Problem } from "schemas";
import { request } from "./api-request";
import { RealEditorRepository } from "./editor-repository";

/** A teacher's routes, under `/teacher` (#573): the session cookie says which
 *  teacher, and the server answers their own rows alone, in the shapes the
 *  organisers' routes do, so the same editors read them. */
export class RealTeacherRepository extends RealEditorRepository implements TeacherClientRepository {
  protected readonly root = '/teacher';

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

  async getPickerCompetitions(): Promise<CompetitionSummaryDto[]> {
    return await request(api => api.get<CompetitionSummaryDto[]>('/teacher/picker-competitions'));
  }

  // A teacher's competition is a relay alone, so it names no game.
  getStrategyGameIds(): Promise<string[]> {
    return Promise.resolve([]);
  }

  async createProblem(problem: Problem, { dryRun }: { dryRun: boolean }): Promise<ProblemWriteResultDto> {
    const url = urlcat('/teacher/problems', { ...(dryRun && { dryRun: 1 }) });
    return await request(api => api.post<ProblemWriteResultDto>(url, { problem }));
  }

  // Without the match credentials, which only the team's own browser needs.
  async getTeams(): Promise<TeamModelDto[]> {
    return await request(api => api.get<TeamModelDto[]>('/teacher/teams'));
  }

  // Into the teacher's own competitions, with identifiers the server makes (teams.ts).
  async importTeams(file: File): Promise<TeamImportResultDto> {
    return await this.importTeamsAt('/teams/import', file);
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
