/** A cell of the team import's own tab-separated format, as both of its
 *  exports write it. The import reads tab-separated text as it is, quoting
 *  nothing and splitting on tabs and line breaks, so a cell carries neither:
 *  one in a team name would shift every column after it. */
export function teamTableCell(value: string | null | undefined): string {
  return (value ?? '').replace(/[\t\r\n]+/g, ' ');
}

/** The team import's columns, named as its exports write them, in their
 *  order. A file may hold them in any order. */
export const TEAM_TABLE_COLUMNS = [
  'Név', 'Verseny', 'Email', 'Egyéb', 'ID', 'Belépőkód', 'Credentials', 'Indítás ettől', 'Indítás eddig',
] as const;
export type TeamTableColumn = typeof TEAM_TABLE_COLUMNS[number];

/** The English names the import takes as well: `scripts/test.tsv` has them, and
 *  so may a list or an export someone kept. */
const ENGLISH_NAMES: Partial<Record<TeamTableColumn, string>> = {
  'Név': 'Teamname',
  'Verseny': 'Competition',
  'Egyéb': 'Other',
  'Belépőkód': 'Login Code',
  'Indítás ettől': 'Opens At',
  'Indítás eddig': 'Closes At',
};

/** The column a header's cell names, in either language and whatever its case. */
export function teamTableColumn(cell: string): TeamTableColumn | undefined {
  const name = cell.trim().toLowerCase();
  return TEAM_TABLE_COLUMNS.find(column =>
    name === column.toLowerCase() || name === ENGLISH_NAMES[column]?.toLowerCase());
}
