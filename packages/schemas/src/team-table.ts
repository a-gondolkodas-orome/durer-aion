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

/** A header without its case and accents: `Nev` is typed for `Név`, and an
 *  accent may be a character of its own, which looks the same. */
const headerKey = (name: string) => name.trim().normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** The column a header's cell names, in either language, whatever its case and
 *  with or without its accents. */
export function teamTableColumn(cell: string): TeamTableColumn | undefined {
  const key = headerKey(cell);
  return TEAM_TABLE_COLUMNS.find(column =>
    key === headerKey(column) || key === headerKey(ENGLISH_NAMES[column] ?? column));
}

/** Tells Excel the file is UTF-8. Read as anything else, the header's accents
 *  come out garbled, and the import refuses the file once saved again. */
const BYTE_ORDER_MARK = '\uFEFF';

/** A file of teams for people to keep, which the import takes back: `rows`
 *  under the columns of `header`. */
export function teamTableFile(
  header: readonly TeamTableColumn[], rows: readonly (readonly (string | null | undefined)[])[],
): string {
  return BYTE_ORDER_MARK + [header, ...rows].map(row => row.map(teamTableCell).join('\t')).join('\n') + '\n';
}
