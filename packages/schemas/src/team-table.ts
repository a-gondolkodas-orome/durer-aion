/** A cell of the team import's own tab-separated format, as both of its
 *  exports write it. The import reads tab-separated text as it is, quoting
 *  nothing and splitting on tabs and line breaks, so a cell carries neither:
 *  one in a team name would shift every column after it. */
export function teamTableCell(value: string | null | undefined): string {
  return (value ?? '').replace(/[\t\r\n]+/g, ' ');
}
