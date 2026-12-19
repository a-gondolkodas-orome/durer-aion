import { teamTableCell } from './team-table';

describe('teamTableCell', () => {
  it.each([
    ['plain text as it is', 'Alpha', 'Alpha'],
    ['no value as empty', null, ''],
    ['a tab or a line break as a space', 'Két\tsoros\r\nnév', 'Két soros név'],
    // Unquoted, the import would read `"Pi"` as `Pi`, and a lone quote would
    // open a cell that runs to the end of the file.
    ['a quote quoted, doubled', '"Pi"', '"""Pi"""'],
    ['an unclosed quote quoted too', '"idézet', '"""idézet"'],
  ])('writes %s', (_, value, written) => {
    expect(teamTableCell(value)).toBe(written);
  });
});
