import { TEAM_TABLE_COLUMNS, teamTableCell, type TeamTableColumn } from 'schemas';
import type { TeamModelDto } from '../dto/TeamStateDto';

// What each file written here is headed with, so that it goes back in through
// the import.
const JOIN_CODES_HEADER: readonly TeamTableColumn[] = ['Név', 'Verseny', 'Belépőkód'];

/** Tells Excel the file is UTF-8. Read as anything else, the header's accents
 *  come out garbled, and the import refuses the file once saved again. */
const BYTE_ORDER_MARK = '\uFEFF';

/** Rows in the importer's column order, with its header, as one file. */
export function teamsTsv(rows: readonly (readonly (string | null | undefined)[])[]): string {
  return BYTE_ORDER_MARK + [TEAM_TABLE_COLUMNS, ...rows].map(row => row.map(teamTableCell).join('\t')).join('\n') + '\n';
}

/** A teacher's file of join codes (#573): the columns their import reads,
 *  which take it back as the same teams, and the code to hand out. */
export function joinCodesTsv(rows: readonly (readonly [string, string | undefined, string | undefined])[]): string {
  return BYTE_ORDER_MARK + [JOIN_CODES_HEADER, ...rows].map(row => row.map(teamTableCell).join('\t')).join('\n') + '\n';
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
