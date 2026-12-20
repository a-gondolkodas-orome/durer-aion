import { teamTableCell } from 'schemas';
import type { TeamModelDto } from '../dto/TeamStateDto';

// The importer's columns, in its order (`COLUMNS` in the backend's
// team_import.ts), so a file written here goes back in through the import.
const TEAM_TSV_HEADER = ['Teamname', 'Competition', 'Email', 'Other', 'ID', 'Login Code', 'Credentials', 'Opens At', 'Closes At'];

/** Rows in the importer's column order, with its header, as one file. */
export function teamsTsv(rows: readonly (readonly (string | null | undefined)[])[]): string {
  return [TEAM_TSV_HEADER, ...rows].map(row => row.map(teamTableCell).join('\t')).join('\n') + '\n';
}

/** A teacher's file of join codes (#573): the columns their import reads,
 *  which take it back as the same teams, and the code to hand out. */
export function joinCodesTsv(rows: readonly (readonly [string, string | undefined, string | undefined])[]): string {
  return [['Teamname', 'Competition', 'Login Code'], ...rows].map(row => row.map(teamTableCell).join('\t')).join('\n') + '\n';
}

/** A row of the importer's export, `teamsTsv`'s columns, as `joinCodesTsv`'s. */
export const joinCodesOfExport = (row: readonly string[]) => [row[0], row[1], row[5]] as const;

/** A team as the admin routes serve it, in the importer's column order. Email
 * and notes can be empty, or null on a database loaded before the import
 * stored empty strings. */
export function teamTsvRow(team: TeamModelDto & { other?: string | null }): (string | null | undefined)[] {
  return [
    team.teamName, team.competitionId, team.email, team.other, team.teamId, team.joinCode, team.credentials,
    team.startOpensAt, team.startClosesAt,
  ];
}

/** Every file of join codes the admin page hands out is named the same way. */
export function joinCodesFileName(): string {
  return `durer-belepokodok-${new Date().toISOString().replace(/[:.]/g, '-')}.tsv`;
}

/** The type a file of teams is downloaded as. */
export const TSV = 'text/tab-separated-values';
