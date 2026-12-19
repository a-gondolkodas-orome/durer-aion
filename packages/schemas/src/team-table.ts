/** A cell of the team import's own tab-separated format, as both of its
 *  exports write it: the import splits on tabs and line breaks, so a cell
 *  carries neither, and reads quotes as a CSV does, so a cell holding one is
 *  quoted, its quotes doubled, to come back as it went out. */
export function teamTableCell(value: string | null | undefined): string {
  const cell = (value ?? '').replace(/[\t\r\n]+/g, ' ');
  return cell.includes('"') ? `"${cell.replace(/"/g, '""')}"` : cell;
}
