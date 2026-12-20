import type { TeamModel } from './model';

export type ExportedTeam = Pick<TeamModel, 'teamName' | 'competitionId' | 'teamId' | 'joinCode'>;

/** The columns `npm run backup:teams` reads, in the names of the import's export. */
const HEADER = ['Teamname', 'Competition', 'ID', 'Login Code'];

/** Every team of `competitionIds` in the database, with its join code, as the
 * TSV the backup round's teams.json is built from (docs/DEPLOYMENT.md § The
 * backup round's endpoint). From the database rather than an import's export,
 * which holds only the teams that import added. A competition with no team is
 * an error: most likely a mistyped id, which would leave its teams out. */
export function exportTeamsTsv(teams: readonly ExportedTeam[], competitionIds: readonly string[]):
  { tsv: string, counts: Map<string, number>, errors: string[] } {
  const counts = new Map(competitionIds.map(id => [id, 0]));
  const rows: string[][] = [];
  const errors: string[] = [];
  for (const team of teams) {
    const count = counts.get(team.competitionId);
    if (count === undefined) continue;
    if (/[\t\r\n]/.test(team.teamName)) {
      errors.push(`A(z) ${team.teamId} azonosítójú csapat nevében tabulátor vagy sortörés van, ezt a TSV nem tudja átvinni.`);
      continue;
    }
    counts.set(team.competitionId, count + 1);
    rows.push([team.teamName, team.competitionId, team.teamId, team.joinCode]);
  }
  for (const [id, count] of counts) {
    if (count === 0) errors.push(`A(z) ${id} versenyben nincs csapat: jó az azonosító?`);
  }
  rows.sort((a, b) => a[1].localeCompare(b[1]) || a[0].localeCompare(b[0]));
  return { tsv: `${[HEADER, ...rows].map(row => row.join('\t')).join('\n')}\n`, counts, errors };
}
