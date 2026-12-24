import { teamTableCell, type TeamTableColumn } from 'schemas';

// The names a teacher types for a set's competition (#573), one per line, as
// the file the teacher's team import takes.

/** The names typed, in order, blank lines left out, and those typed twice:
 *  the import takes a repeated name as the one participant. */
export function readNames(text: string): { names: string[], repeated: string[] } {
  const names = text.split(/\r?\n/).map(line => teamTableCell(line).trim()).filter(name => name !== '');
  return { names, repeated: [...new Set(names.filter((name, index) => names.indexOf(name) !== index))] };
}

const HEADER: readonly TeamTableColumn[] = ['Név', 'Verseny'];

/** The import's file, putting each name in the competition. */
export function namesTsv(names: readonly string[], competitionId: string): string {
  return [HEADER, ...names.map(name => [name, competitionId])]
    .map(row => row.join('\t')).join('\n') + '\n';
}
