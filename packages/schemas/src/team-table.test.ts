import { teamTableCell } from './team-table';

describe('teamTableCell', () => {
  it.each([
    ['plain text as it is', 'Alpha', 'Alpha'],
    ['no value as empty', null, ''],
    ['a tab or a line break as a space', 'Két\tsoros\r\nnév', 'Két soros név'],
    // The import reads tab-separated text without quotes, so they need none.
    ['quotes as they are', '"Pi" "idézet', '"Pi" "idézet'],
  ])('writes %s', (_, value, written) => {
    expect(teamTableCell(value)).toBe(written);
  });
});
