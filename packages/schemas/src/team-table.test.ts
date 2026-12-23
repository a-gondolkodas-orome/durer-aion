import { TEAM_TABLE_COLUMNS, teamTableCell, teamTableColumn } from './team-table';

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

describe('teamTableColumn', () => {
  const ENGLISH = ['Teamname', 'Competition', 'Email', 'Other', 'ID', 'Login Code', 'Credentials', 'Opens At', 'Closes At'];

  it('takes each column by its Hungarian and its English name', () => {
    expect(TEAM_TABLE_COLUMNS.map(teamTableColumn)).toEqual(TEAM_TABLE_COLUMNS);
    expect(ENGLISH.map(teamTableColumn)).toEqual(TEAM_TABLE_COLUMNS);
  });

  it('without its accents, or with each a character of its own', () => {
    expect(['nev', 'Nev', 'Név'.normalize('NFD')].map(teamTableColumn)).toEqual(['Név', 'Név', 'Név']);
    expect(['Egyeb', 'Belepokod', 'inditas ettol', 'Inditas eddig'].map(teamTableColumn))
      .toEqual(['Egyéb', 'Belépőkód', 'Indítás ettől', 'Indítás eddig']);
  });

  it('whatever the case and the padding, and no other name', () => {
    expect(teamTableColumn(' BELÉPŐKÓD ')).toBe('Belépőkód');
    expect(teamTableColumn('login code')).toBe('Belépőkód');
    expect(teamTableColumn('Iskola')).toBeUndefined();
  });
});
