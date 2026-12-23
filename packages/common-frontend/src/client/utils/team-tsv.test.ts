import { joinCodesTsv, teamsTsv } from './team-tsv';

// Without it Excel may read the accents of the header garbled, and the import
// refuses the file it then saves. Reading a Blob as text drops the mark, so
// the pages' own download tests cannot see it.
it.each([
  ['every team', teamsTsv([['Őrs', 'c']]), '\uFEFFNév\tVerseny\t'],
  ['join codes', joinCodesTsv([['Őrs', 'c', '111-2222-333']]), '\uFEFFNév\tVerseny\tBelépőkód\nŐrs\tc\t111-2222-333\n'],
])('the file of %s starts with one byte order mark', (_, file, start) => {
  expect(file.startsWith(start)).toBe(true);
  expect(file.lastIndexOf('\uFEFF')).toBe(0);
});
