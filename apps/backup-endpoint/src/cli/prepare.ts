import type { CompetitionConfig } from 'schemas';
import { teamTableCell } from 'schemas';
import { import_teams_from_file } from '../../../online-backend/src/server/team_import';
import type { TeamModel } from '../../../online-backend/src/server/model';
import type { Round, TeamRecord, TeamsFile } from '../teams_file.ts';
import { isId, isInstant } from '../teams_file.ts';
import { MemoryTeams } from './memory_teams.ts';

/** A refusal the organiser can act on: printed as it is, with no stack trace. */
export class Refusal extends Error {}

/** The round from the command's arguments, or why they do not name one. */
export function readRound(name: string | undefined, opensAt: string | undefined, closesAt: string | undefined): Round {
  if (!isId(name)) {
    throw new Refusal('A --round a forduló neve: ékezet nélküli betűk, számok, „-”, „_” és „.”, például 2026-online.');
  }
  if (!isInstant(opensAt) || !isInstant(closesAt)) {
    throw new Refusal('A --opens és a --closes időpont kell legyen időzónával, például 2026-11-20T15:00+01:00.');
  }
  if (Date.parse(opensAt) >= Date.parse(closesAt)) throw new Refusal('A --closes nem a --opens utáni.');
  return { name, window: { opensAt, closesAt } };
}

/** The teams of the completed list at `completed`, if there is one yet, with
 * those of the list at `list` added or updated: the live import, run twice, so
 * a list means here what it means there. A team keeps the code it was first
 * given. Refuses the whole list if any row of it fails. */
export async function completeTeams(
  list: string, completed: string | undefined, competitions: readonly CompetitionConfig[], print: (line: string) => void,
): Promise<TeamModel[]> {
  const teams = new MemoryTeams();
  const source = { listCompetitions: () => Promise.resolve([...competitions]) };
  for (const file of completed === undefined ? [list] : [completed, list]) {
    const { successful, existing, failed, logs } = await import_teams_from_file(teams, file, source);
    for (const line of logs.value) print(line);
    // A file refused whole counts no failed row, and no team either.
    if (failed > 0 || successful + existing === 0) {
      throw new Refusal(`${file}: ${failed > 0 ? `${failed} sor hibás` : 'egy résztvevő sincs benne'}, így semmi sem készült el.`);
    }
  }
  return teams.teams;
}

const COLUMNS = ['Teamname', 'Competition', 'Email', 'Other', 'ID', 'Login Code', 'Credentials', 'Opens At', 'Closes At'];

/** The completed list, as the live import's own export writes one. */
export function completedList(teams: readonly TeamModel[]): string {
  const rows = teams.map(team => [
    team.teamName, team.competitionId, team.email, team.other, team.teamId, team.joinCode, team.credentials,
    team.startOpensAt, team.startClosesAt,
  ].map(teamTableCell));
  return `${[COLUMNS, ...rows].map(row => row.join('\t')).join('\n')}\n`;
}

export function teamRecords(teams: readonly TeamModel[]): (TeamRecord & { joinCode: string })[] {
  return teams.map(({ teamId, teamName, competitionId, joinCode, startOpensAt, startClosesAt }) => ({
    teamId, teamName, competitionId, joinCode,
    ...(startOpensAt !== null && { window: { opensAt: startOpensAt, ...(startClosesAt !== null && { closesAt: startClosesAt }) } }),
  }));
}

/** The names of the teams `stored` lets in that `next`, a file of the same
 * round, would not, or not by the code they were given: a sign that `next` was
 * made on another machine, without the completed list, so with new codes. */
export function lockedOut(stored: TeamsFile, next: TeamsFile): string[] {
  if (stored.round.name !== next.round.name) return [];
  return Object.entries(stored.teams).filter(([hash, { teamId }]) => next.teams[hash]?.teamId !== teamId)
    .map(([, { teamName }]) => teamName);
}
