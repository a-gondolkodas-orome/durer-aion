import { createContext, useContext } from 'react';
import { FROM_COMPETITION_PARAM } from './admin-params';

// The competition and problem editors serve two areas: the organisers' admin
// page, `/admin`, and a teacher's own pages, `/tanar` (#573). Each lays its
// pages out under its base alike (`adminPath` in Main.tsx reads either), and
// links within itself only.

export interface AdminArea {
  /** Where the area's pages are. */
  base: '/admin' | '/tanar';
  /** Where its competitions are listed. */
  competitionsPath: string;
  /** Whether it is a teacher's, who reads the organisers' problems and uses
   *  them as their own copies. */
  teacher: boolean;
}

export const ORGANISERS_AREA: AdminArea = { base: '/admin', competitionsPath: '/admin?tab=competitions', teacher: false };
export const TEACHER_AREA: AdminArea = { base: '/tanar', competitionsPath: '/tanar', teacher: true };

const AdminAreaContext = createContext<AdminArea>(ORGANISERS_AREA);
export const AdminAreaProvider = AdminAreaContext.Provider;
export const useAdminArea = (): AdminArea => useContext(AdminAreaContext);

export interface AdminPaths {
  competitions: string;
  /** Where a new competition is made (`NewCompetitionPage`). */
  newCompetition: string;
  /** A competition's own page (CompetitionPage.tsx). */
  competition(competitionId: string): string;
  /** A competition's edit page (CompetitionEditPage.tsx). */
  competitionEdit(competitionId: string): string;
  /** A problem's editor (ProblemEditPage.tsx), opened from a competition's page or not. */
  problemEdit(problemId: string, competitionId?: string): string;
}

export function adminPaths({ base, competitionsPath }: AdminArea): AdminPaths {
  const competition = (competitionId: string) => `${base}/competition/${encodeURIComponent(competitionId)}`;
  return {
    competitions: competitionsPath,
    newCompetition: `${base}/competition/new`,
    competition,
    competitionEdit: competitionId => `${competition(competitionId)}/edit`,
    problemEdit: (problemId, competitionId) => {
      const path = `${base}/problem/${encodeURIComponent(problemId)}`;
      return competitionId === undefined ? path
        : `${path}?${new URLSearchParams({ [FROM_COMPETITION_PARAM]: competitionId }).toString()}`;
    },
  };
}

export const useAdminPaths = (): AdminPaths => adminPaths(useAdminArea());
