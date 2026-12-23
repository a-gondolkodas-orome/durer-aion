import type { PostgresStore } from 'bgio-postgres';
import { Sequelize, UniqueConstraintError, ValidationErrorItem } from 'sequelize';
import { TeamsRepository } from './db';
import { OTHER_IMPORT_MAX_LENGTH, TeamModel } from './model';
import { import_teams_from_file, import_teams_from_file_locally } from './team_import';
import { createRegistry } from 'problem-bank';
import { TEAM_TABLE_COLUMNS, teamTableCell } from 'schemas';
import { readFileSync } from 'fs';
import type { Mock, MockInstance } from 'vitest';

vi.mock('fs');

// A real repository over a postgres Sequelize that is never connected, as
// model.test.ts uses. `create` is stubbed to run the model's own validators,
// which sequelize runs in process before any SQL, so a row refused here is one
// the real insert refuses too. The unique constraints are the one check that
// lives in postgres itself: `create` fakes the teamName one, and db.postgres.test.ts
// holds the real ones.
const sequelize = new Sequelize('db', 'user', 'password', { dialect: 'postgres', logging: false });

const TEAM_ID = '8eae8669-125c-42e5-8b49-89afbac31679';
const JOIN_CODE = '111-2222-333';
const CREDENTIALS = '67676767-6767-4767-a767-676767676768';

const HEADER = 'Teamname\tCompetition\tEmail\tOther\tID\tLogin Code\tCredentials';
const C = 'testroundc--99-online-c';
const D = 'testroundd--99-online-d';
const E = 'testrounde--99-online-e';

const RELAY_ONLY = 'testrelay0--relay-only';

// Three competitions named the way a round of the Dürer is, which the import
// takes by that name too, and one that is a relay alone.
const named = (category: string) => ({
  languages: ['hu' as const],
  strategy: { durationMinutes: 20, gameId: 'minta-ketkupac' },
  metadata: { kind: 'competition' as const, edition: 99, round: 'online' as const, category },
});
const registry = createRegistry([{
  problems: { 'testproble--one': { answer: 1, content: { hu: { problemText: '1?' } } } },
  competitions: {
    [C]: named('C'),
    [D]: named('D'),
    [E]: named('E'),
    [RELAY_ONLY]: {
      languages: ['hu'],
      relay: { durationMinutes: 30, problems: [{ problemId: 'testproble--one', points: 3 }] },
      metadata: { kind: 'other', label: { hu: 'Csak váltó' } },
    },
  },
}]);

/** The file the import reads: a string as UTF-8, as an editor saves it. */
function holds(content: string | Uint8Array) {
  (readFileSync as Mock).mockReturnValue(typeof content === 'string' ? Buffer.from(content, 'utf-8') : content);
}

function tsv(...rows: string[][]) {
  holds([HEADER, ...rows.map(row => row.join('\t'))].join('\n'));
}

describe('import_teams_from_file', () => {
  let teams: TeamsRepository;
  let create: MockInstance;
  // The teams already there when the import reads them.
  let live: TeamModel[];

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(sequelize, 'sync').mockResolvedValue(sequelize);
    live = [];
    vi.spyOn(TeamModel, 'findAll').mockImplementation(async () => live);
    teams = new TeamsRepository({ sequelize } as unknown as PostgresStore);
    const names = new Set<string>();
    create = vi.spyOn(TeamModel, 'create').mockImplementation((async (values: TeamModel) => {
      const team = await TeamModel.build(values).validate();
      // Unique per competition, as the real constraint is.
      const key = JSON.stringify([values.competitionId, values.teamName]);
      if (names.has(key)) {
        throw new UniqueConstraintError({
          // What postgres' refusal carries through sequelize: the column, and
          // the key a unique violation has.
          errors: [{ message: 'Teamname already exists.', path: 'teamName', validatorKey: 'not_unique' } as ValidationErrorItem],
        });
      }
      names.add(key);
      return team;
    }) as unknown as typeof TeamModel.create);
  });

  it('should handle a proper header with valid data correctly', async () => {
    tsv(['Test Team', C, 'test@example.com', 'Some Info', '', '', '']);

    const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

    expect(create).toHaveBeenCalledTimes(1);
    expect(result.successful).toBe(1);
    expect(result.failed).toBe(0);
  });

  describe('takes Email and Other as optional', () => {
    it.each([
      ['left blank', `${HEADER}\nTest Team\t${C}\t\t\t\t\t\n`],
      ['left out, the row ending after Competition', `${HEADER}\nTest Team\t${C}\n`],
      ['left out of the file, which names teams and competitions alone', `Teamname\tCompetition\nTest Team\t${C}\n`],
    ])('%s', async (_, file) => {
      holds(file);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result.successful).toBe(1);
      expect(create.mock.calls[0][0]).toMatchObject({ other: '' });
      // An organiser acts on these, and a warning per team for a column the
      // file need not fill would bury them.
      expect(result.logs.value).toEqual([]);
      expect(result.export_table[0].slice(0, 4)).toEqual(['Test Team', C, '', '']);
    });
  });

  // Tabs turned into spaces on the way, as a paste out of a web page or an
  // editor does. Each line then reads as one column, and was skipped as an
  // "empty row": nothing imported, and nothing counted as failed.
  it('refuses a file with no separator, saying which it may have', async () => {
    holds('Teamname  Competition\nimporttest  x\nsuper name  y\n');

    const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

    expect(result.successful).toBe(0);
    expect(create).not.toHaveBeenCalled();
    // Only that: read as one cell, the header would also seem to lack the
    // columns it plainly names.
    expect(result.logs.value).toEqual([
      'Egy résztvevő sem került be. A fejlécben nincs elválasztó: az oszlopokat tabulátorral, pontosvesszővel vagy '
        + 'vesszővel kell elválasztani, nem szóközzel.',
      'A fájl első sora: „Teamname  Competition”',
    ]);
  });

  it('does not take an empty first line for a header without tabs', async () => {
    holds('\nAlpha\ta@b.com\n');

    const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

    expect(result.successful).toBe(0);
    expect(result.logs.value[0]).toMatch(/^Egy résztvevő sem került be\. Az első sornak a fejlécnek kell lennie/);
  });

  it('fails a row with no tab under a header that has them', async () => {
    holds(`Teamname\tCompetition\nimporttest  D\nGood\t${C}\n`);

    const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

    expect(result.successful).toBe(1);
    expect(result.failed).toBe(1);
    expect(result.logs.value).toEqual(['2. sor: nincs benne tabulátor („importtest  D”), az oszlopokat a fejléchez '
      + 'hasonlóan tabulátorral kell elválasztani, nem szóközzel.']);
  });

  // What a spreadsheet saves, whatever the file is called: the content says
  // what separates its columns and how its text is encoded.
  describe('reads a spreadsheet\'s CSV as well as tab-separated text', () => {
    const imported = () => create.mock.calls.map(([values]) => (values as TeamModel).teamName);

    it.each([
      ['comma', `Teamname,Competition,Email\nAlpha,${C},a@b.hu\n`],
      // Excel's CSV where the decimal mark is a comma, as in Hungarian.
      ['semicolon', `Teamname;Competition;Email\r\nAlpha;${C};a@b.hu\r\n`],
      // Excel for Mac's "CSV (Macintosh)" ends its lines in a bare carriage return.
      ['comma, with old Mac line endings', `Teamname,Competition,Email\rAlpha,${C},a@b.hu\r`],
      ['semicolon, with a Hungarian header', `Név;Verseny;Email\nAlpha;${C};a@b.hu\n`],
      ['tab, with the header in another case and order', `email\tCOMPETITION\tteamname\na@b.hu\t${C}\tAlpha\n`],
    ])('separated by %s', async (_, file) => {
      holds(file);

      const result = await import_teams_from_file(teams, 'csapatok.txt', registry.competitionSource);

      expect(result.successful).toBe(1);
      expect(create.mock.calls[0][0]).toMatchObject({ teamName: 'Alpha', competitionId: C, email: 'a@b.hu' });
      expect(result.logs.value).toEqual([]);
    });

    it('takes a quoted cell as a spreadsheet writes one: with the separator, a doubled quote, a line break', async () => {
      holds(`Teamname;Competition\n"Kiss; Nagy";${C}\n"Az ""Egyik""";${C}\n"Két\nsoros";${C}\nA "B" csapat;${C}\n`);

      const result = await import_teams_from_file(teams, 'x', registry.competitionSource);

      expect(result.successful).toBe(4);
      // A line break would split the row it is exported in.
      expect(imported()).toEqual(['Kiss; Nagy', 'Az "Egyik"', 'Két soros', 'A "B" csapat']);
    });

    it('names a row by the line it starts on, past a cell that spans two', async () => {
      holds(`Teamname,Competition\n"Két\nsoros",${C}\nRossz\n`);

      const result = await import_teams_from_file(teams, 'x', registry.competitionSource);

      expect(result.logs.value).toEqual(['4. sor: nincs benne vessző („Rossz”), az oszlopokat a fejléchez hasonlóan '
        + 'vesszővel kell elválasztani, nem szóközzel.']);
    });

    it('refuses a file whose quote is never closed, rather than reading the rest as one cell', async () => {
      holds(`Teamname,Competition\n"Alpha,${C}\nBeta,${C}\n`);

      const result = await import_teams_from_file(teams, 'x', registry.competitionSource);

      expect(result.successful).toBe(0);
      expect(create).not.toHaveBeenCalled();
      expect(result.logs.value[0]).toMatch(/^Egy résztvevő sem került be\. Egy idézőjellel kezdődő mező nincs lezárva/);
    });

    // Tab-separated text quotes nothing: a team called `"Pi"` stays so, and a
    // quote never closed is the cell's own, not one to run to the end of the file.
    it('reads tab-separated text as it is, quotes and all', async () => {
      holds(`Teamname\tCompetition\n"Pi"\t${C}\n"Pi csapat\t${C}\n"Az ""Egyik"""\t${C}\nBeta\t${C}\n`);

      const result = await import_teams_from_file(teams, 'x', registry.competitionSource);

      expect(result.successful).toBe(4);
      expect(imported()).toEqual(['"Pi"', '"Pi csapat', '"Az ""Egyik"""', 'Beta']);
    });

    // Excel's tab-delimited save quotes a cell holding a comma or a quote,
    // which tab-separated text keeps as it is: said, by line, once.
    it('points out a tab-separated cell quoted as a spreadsheet quotes it, and keeps it', async () => {
      holds(`Teamname\tCompetition\tOther\n"Kiss, Nagy"\t${C}\t\nAlpha\t${C}\t"Az ""Egyik"""\n"Pi"\t${C}\t\n`);

      const result = await import_teams_from_file(teams, 'x', registry.competitionSource);

      expect(result.successful).toBe(3);
      expect(imported()).toEqual(['"Kiss, Nagy"', 'Alpha', '"Pi"']);
      expect(result.logs.value).toEqual(['2., 3. sor: idézőjelek közti mező, ahogy egy táblázatkezelő tabulátorral '
        + 'tagolt mentése írja. Tabulátorral tagolt fájlban az idézőjel a mező része, és így is olvastuk be. Ha nem '
        + 'az, a táblázatot CSV-ként mentve importáld.']);
      expect(result.logs.sev).toEqual(['warn']);
    });

    it('does not point out a quoted cell in a CSV, which reads its quotes', async () => {
      holds(`Teamname,Competition\n"Kiss, Nagy",${C}\n`);

      const result = await import_teams_from_file(teams, 'x', registry.competitionSource);

      expect(imported()).toEqual(['Kiss, Nagy']);
      expect(result.logs.value).toEqual([]);
    });

    // The join-code download is imported again to keep the codes, so its
    // names must come back as they went out.
    it('reads back the quotes its own export writes', async () => {
      const rows = [['"Pi"', C, '', '"idézet', '', '', ''], ['A "B" csapat', C, '', '', '', '', '']];
      holds([HEADER, ...rows.map(row => row.map(teamTableCell).join('\t'))].join('\n'));

      const result = await import_teams_from_file(teams, 'x', registry.competitionSource);

      expect(result.logs.value).toEqual([]);
      expect(create.mock.calls.map(([values]) => [(values as TeamModel).teamName, (values as TeamModel).other]))
        .toEqual([['"Pi"', '"idézet'], ['A "B" csapat', '']]);
    });

    it.each([
      ['UTF-8 with the byte order mark Excel writes', Buffer.from(`\ufeffTeamname;Competition\nŐrs Űr;${C}\n`)],
      // Hungarian Excel's plain CSV, where Ő is 0xD5 and Ű 0xDB.
      ['Windows-1250', Buffer.concat([
        Buffer.from('Teamname;Competition\n'), Buffer.from([0xd5]), Buffer.from('rs '), Buffer.from([0xdb]),
        Buffer.from(`r;${C}\n`),
      ])],
      // Excel's "Unicode text": UTF-16 with its byte order mark, tab-separated.
      ['UTF-16', Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(`Teamname\tCompetition\nŐrs Űr\t${C}\n`, 'utf16le')])],
    ])('decodes %s', async (_, bytes) => {
      holds(bytes);

      const result = await import_teams_from_file(teams, 'x', registry.competitionSource);

      expect(result.successful).toBe(1);
      expect(imported()).toEqual(['Őrs Űr']);
      expect(result.logs.value).toEqual([]);
    });

    // A UTF-8 list with one Windows-1250 row joined on: read whole as
    // Windows-1250, its UTF-8 accents come out garbled.
    it('says where a file mixing UTF-8 and another encoding breaks', async () => {
      holds(Buffer.concat([
        Buffer.from(`Teamname;Competition\r\nŐrs;${C}\r\n`), Buffer.from([0xdb]), Buffer.from(`r;${C}\r\n`),
      ]));

      const result = await import_teams_from_file(teams, 'x', registry.competitionSource);

      expect(result.successful).toBe(2);
      expect(result.logs.sev).toEqual(['warn']);
      expect(result.logs.value[0]).toMatch(/^A fájl 3\. sorában olyan bájt van, amely nem UTF-8/);
    });

    it.each([
      ['a workbook', Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00]), /munkafüzete .* mentsd el CSV-ként/],
      ['binary', Buffer.from([0x01, 0x00, 0x02]), /^Egy résztvevő sem került be\. Ez nem szöveges fájl/],
    ])('refuses %s, saying what to save instead', async (_, bytes, said) => {
      holds(bytes);

      const result = await import_teams_from_file(teams, 'teams.tsv', registry.competitionSource);

      expect(result.successful).toBe(0);
      expect(result.logs.value).toHaveLength(1);
      expect(result.logs.value[0]).toMatch(said);
    });
  });

  it('passes over blank lines without a word', async () => {
    holds(`${HEADER}\n\nTest Team\t${C}\n   \n\r\n`);

    const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

    expect(result.successful).toBe(1);
    expect(result.failed).toBe(0);
    expect(result.logs.value).toEqual([]);
  });

  describe('reads each column by its header', () => {
    // Read by position, this file put every team's email in its notes and its
    // notes in its email, with only a warning to say so.
    it('whatever the order, and whatever the case', async () => {
      holds(
        `other\tTEAMNAME\tEmail\tcompetition\nSome Info\tTest Team\ttest@example.com\t${C}\n`,
      );

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result.successful).toBe(1);
      expect(create.mock.calls[0][0]).toMatchObject({
        teamName: 'Test Team', competitionId: C, email: 'test@example.com', other: 'Some Info',
      });
      expect(result.logs.value).toEqual([]);
      // The export keeps the import's own order, so it goes back in as it is.
      expect(result.export_table[0].slice(0, 4)).toEqual(['Test Team', C, 'test@example.com', 'Some Info']);
    });

    it('by its Hungarian name as by its English one, every column', async () => {
      const row = ['Test Team', C, 'test@example.com', 'Some Info', TEAM_ID, JOIN_CODE, CREDENTIALS, '2026-11-21T15:00+01:00', '2026-11-21T21:30+01:00'];
      holds(`${TEAM_TABLE_COLUMNS.join('\t')}\n${row.join('\t')}\n`);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result.logs.value).toEqual([]);
      expect(result.export_table).toEqual([row]);
    });

    it('refuses a header naming a column in both languages, quoting both', async () => {
      holds(`Teamname\tCompetition\tNév\nA\t${C}\tB\n`);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(create).not.toHaveBeenCalled();
      expect(result.logs.value).toContain('Egy résztvevő sem került be. Ugyanaz az oszlop többször is szerepel a fejlécben: Teamname, Név.');
    });

    it('ignores a column it does not know, saying so once', async () => {
      holds(`Teamname\tSchool\tCompetition\tCategory\tPhone\nA\tRadnóti\t${C}\tC\t1\nB\tPetőfi\t${D}\tD\t2\n`);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result.successful).toBe(2);
      expect(result.logs.value.filter((_, i) => result.logs.sev[i] === 'warn'))
        .toEqual(['Ezeket az oszlopokat nem ismerjük, kimaradnak: School, Category, Phone']);
    });

    // Rows pasted out of a spreadsheet without the line above them: the first
    // team was read as the header and dropped, with the rest imported.
    it('refuses a file whose first line is a team rather than a header', async () => {
      holds('Alpha\ta@b.com\nBravo\tb@b.com\n');

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result.successful).toBe(0);
      expect(create).not.toHaveBeenCalled();
      expect(result.logs.value[0]).toBe('Egy résztvevő sem került be. Az első sornak a fejlécnek kell lennie, '
        + 'benne legalább a Név és a Verseny oszloppal; ebből hiányzik: Név, Verseny.');
    });

    it('refuses a header that names a column twice', async () => {
      holds(`Teamname\tCompetition\tEmail\temail\nA\t${C}\ta@b.com\tx@y.com\n`);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result.successful).toBe(0);
      expect(create).not.toHaveBeenCalled();
      expect(result.logs.value).toContain('Egy résztvevő sem került be. Ugyanaz az oszlop többször is szerepel a fejlécben: Email, email.');
    });
  });

  describe('the competition each row names', () => {
    // The online round is the C, D and E competitions at once, from one
    // registration list.
    it('stores each team with its own', async () => {
      tsv(['Alpha', C, '', '', '', '', ''], ['Bravo', D, '', '', '', '', ''], ['Charlie', ` ${E} `, '', '', '', '', '']);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result).toMatchObject({ successful: 3, failed: 0 });
      expect(create.mock.calls.map(([values]) => values.competitionId)).toEqual([C, D, E]);
      expect(result.export_table.map(row => row[1])).toEqual([C, D, E]);
    });

    // Any registered competition, whatever its matches: a relay-only one
    // simply has no strategy match to start.
    it('takes a relay-only competition', async () => {
      tsv(['Alpha', RELAY_ONLY, '', '', '', '', '']);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result.successful).toBe(1);
      expect(create.mock.calls[0][0]).toMatchObject({ competitionId: RELAY_ONLY });
    });

    it.each([
      ['none', '', '2. sor (Alpha): hiányzik a verseny: az azonosítója vagy a neve, például 20 online C.'],
      ['one the registry does not have', 'nosuchcomp--x',
        '2. sor (Alpha): Nincs ilyen verseny: „nosuchcomp--x”. Az azonosítója vagy a neve kell, például: 20 online C.'],
      ['a name no competition has', '99 online B',
        '2. sor (Alpha): Nincs ilyen verseny: „99 online B”. Az azonosítója vagy a neve kell, például: 20 online C.'],
    ])('fails a row naming %s, and goes on', async (_, competitionId, message) => {
      tsv(['Alpha', competitionId, '', '', '', '', ''], ['Bravo', C, '', '', '', '', '']);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result).toMatchObject({ successful: 1, existing: 0, failed: 1 });
      expect(create).toHaveBeenCalledTimes(1);
      expect(result.export_table.map(row => row[0])).toEqual(['Bravo']);
      expect(result.logs.value).toEqual([message]);
    });

    // Organisers know a round by its edition, round and category, not by
    // an id; the export writes the id, which stays put.
    it('takes a competition by its name too', async () => {
      tsv(['Alpha', '99 online C', '', '', '', '', ''], ['Bravo', '99. internetes d', '', '', '', '', '']);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result).toMatchObject({ successful: 2, failed: 0 });
      expect(create.mock.calls.map(([values]) => values.competitionId)).toEqual([C, D]);
      expect(result.export_table.map(row => row[1])).toEqual([C, D]);
    });

    it('knows a team already there when the row names its competition by name', async () => {
      live = [TeamModel.build({
        teamName: 'Alpha', competitionId: C, email: '', other: '', pageState: 'HOME',
        teamId: TEAM_ID, joinCode: JOIN_CODE, credentials: CREDENTIALS, relayMatchID: null, strategyMatchID: null,
      })];
      tsv(['Alpha', '99 online C', '', '', '', '', '']);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result).toMatchObject({ successful: 0, existing: 1, failed: 0 });
    });

    // A team name is unique within its competition only.
    it('takes the same team name in two competitions', async () => {
      tsv(['Twin', C, '', '', '', '', ''], ['Twin', D, '', '', '', '', '']);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result).toMatchObject({ successful: 2, failed: 0 });
    });
  });

  it('should generate default teamId if missing', async () => {
    tsv(['Test Team', C, 'test@example.com', 'Some Info', '', JOIN_CODE, CREDENTIALS]);

    const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

    expect(result.successful).toBe(1);
    expect(result.export_table[0][4]).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('should generate default login_code if missing', async () => {
    tsv(['Test Team', C, 'test@example.com', 'Some Info', TEAM_ID, '', CREDENTIALS]);

    const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

    expect(result.successful).toBe(1);
    expect(result.export_table[0][5]).toMatch(/^[0-9]{3}-[0-9]{4}-[0-9]{3}$/);
  });

  it('should generate default credentials if missing', async () => {
    tsv(['Test Team', C, 'test@example.com', 'Some Info', TEAM_ID, JOIN_CODE, '']);

    const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

    expect(result.successful).toBe(1);
    expect(result.export_table[0][6]).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('keeps the values a row supplies', async () => {
    tsv(['Test Team', C, 'test@example.com', 'Some Info', TEAM_ID, JOIN_CODE, CREDENTIALS]);

    const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

    expect(result.export_table)
      .toEqual([['Test Team', C, 'test@example.com', 'Some Info', TEAM_ID, JOIN_CODE, CREDENTIALS, '', '']]);
  });

  describe('reads a team\'s own start window', () => {
    const withWindow = (...rows: string[][]) =>
      holds([`Teamname\tCompetition\tOpens At\tCloses At`, ...rows.map(row => row.join('\t'))].join('\n'));
    const OPENS = '2026-11-21T15:00+01:00';
    const CLOSES = '2026-11-21T21:30+01:00';

    it('from Opens At and Closes At, either of them blank meaning no end, both no window, and writes it back',
      async () => {
        withWindow(['A', C, OPENS, CLOSES], ['B', C, OPENS, ''], ['C', C, '', '']);

        const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

        expect(result.logs.value).toEqual([]);
        expect(create.mock.calls.map(([values]) => [values.startOpensAt, values.startClosesAt]))
          .toEqual([[OPENS, CLOSES], [OPENS, null], [null, null]]);
        expect(result.export_table.map(row => row.slice(7))).toEqual([[OPENS, CLOSES], [OPENS, ''], ['', '']]);
      });

    it.each([
      ['a Closes At alone', ['A', C, '', CLOSES], '2. sor (A): az Indítás eddig csak az Indítás ettől mezővel együtt adható meg.'],
      ['a time with no offset', ['A', C, '2026-11-21T15:00', ''],
        '2. sor (A): az Indítás ettől („2026-11-21T15:00”) és az Indítás eddig („”) időpont kell legyen időzónával, '
          + 'például 2026-11-20T15:00+01:00, és az Indítás eddig az Indítás ettől után.'],
      ['a window closing before it opens', ['A', C, CLOSES, OPENS],
        `2. sor (A): az Indítás ettől („${CLOSES}”) és az Indítás eddig („${OPENS}”) időpont kell legyen időzónával, `
          + 'például 2026-11-20T15:00+01:00, és az Indítás eddig az Indítás ettől után.'],
    ])('fails a row with %s, and goes on', async (_, row, message) => {
      withWindow(row, ['B', C, '', '']);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result).toMatchObject({ successful: 1, failed: 1 });
      expect(result.logs.value).toEqual([message]);
    });
  });

  describe('refuses a row the model refuses, and goes on', () => {
    it.each([
      ['a login code in the wrong format', ['Bad', C, '', 'x', '', 'ABC-123-XYZ', ''], '2. sor (Bad): a belépőkód nem 111-2222-333 alakú.'],
      ['a team id that is not a UUID', ['Bad', C, '', 'x', 'custom-id', '', ''], '2. sor (Bad): az ID nem érvényes UUIDv4.'],
      ['credentials that are not a UUID', ['Bad', C, '', 'x', '', '', 'not-a-uuid'], '2. sor (Bad): a Credentials nem érvényes UUID.'],
      ['a team name over 255 characters', ['B'.repeat(256), C, '', 'x', '', '', ''], `2. sor (${'B'.repeat(256)}): a név túl hosszú (legfeljebb 255 karakter).`],
      ['an email over 255 characters', ['Bad', C, 'e'.repeat(256), 'x', '', '', ''], '2. sor (Bad): az Email túl hosszú (legfeljebb 255 karakter).'],
    ])('%s', async (_, row, message) => {
      tsv(row, ['Good', C, '', 'x', '', '', '']);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result.failed).toBe(1);
      expect(result.successful).toBe(1);
      expect(result.export_table.map(exported => exported[0])).toEqual(['Good']);
      expect(result.logs.value).toEqual([message]);
    });
  });

  it('refuses an other field over the import limit before reaching the model', async () => {
    tsv(['Test Team', C, '', 'o'.repeat(OTHER_IMPORT_MAX_LENGTH + 1), '', '', '']);

    const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

    expect(result.failed).toBe(1);
    expect(create).not.toHaveBeenCalled();
    expect(result.logs.value).toEqual(
      [`2. sor (Test Team): az Egyéb túl hosszú (${OTHER_IMPORT_MAX_LENGTH + 1} karakter, legfeljebb ${OTHER_IMPORT_MAX_LENGTH}).`]);
  });

  // One line per problem, each naming where it is: the admin page lists them
  // as they come, so a line that only says "see above" is no use there.
  it('names the line and the team in each problem, and nothing else', async () => {
    tsv(['Alpha', C, '', '', '', '', ''], ['Bravo', C, '', '', '', 'ABC', ''], ['', C, 'c@d.com', '', '', '', '']);

    const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

    expect(result.logs.value).toEqual([
      '3. sor (Bravo): a belépőkód nem 111-2222-333 alakú.',
      '4. sor: hiányzik a név.',
    ]);
    expect(result.logs.sev).toEqual(['error', 'error']);
  });

  it('reports a team name the table already has, and goes on', async () => {
    tsv(
      ['Twice', C, '', 'first', '', '', ''],
      ['Twice', C, '', 'second', '', '', ''],
      ['Once', C, '', 'third', '', '', ''],
    );

    const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

    expect(result.successful).toBe(2);
    expect(result.failed).toBe(1);
    expect(result.export_table.map(exported => exported[3])).toEqual(['first', 'third']);
    expect(result.logs.value).toEqual(['3. sor (Twice): már van ilyen nevű résztvevő ebben a versenyben.']);
  });

  // Re-running a grown registration list is how late teams are added. Each
  // team already there used to fail its row, so one real problem in the file
  // hid among a line per team that was fine.
  describe('a team that is already there', () => {
    let n = 0;
    const liveTeam = (teamName: string, fields: Partial<TeamModel> = {}) => {
      const k = String(++n).padStart(3, '0');
      return TeamModel.build({
        teamName, competitionId: C, email: 'a@b.com', other: '', pageState: 'HOME',
        teamId: `8eae8669-125c-42e5-8b49-89afbac31${k}`, joinCode: `111-2222-${k}`,
        credentials: `67676767-6767-4767-a767-676767676${k}`, relayMatchID: null, strategyMatchID: null,
        ...fields,
      });
    };

    it('is left as it is when the file says the same, and all of them are one line, ahead of the real problems', async () => {
      live = Array.from({ length: 12 }, (_, i) => liveTeam(`Old ${i + 1}`));
      tsv(
        ...live.map(team => [team.teamName, C, 'a@b.com', '', '', '', '']),
        ['New', C, '', '', '', '', ''],
        ['Bad', C, '', '', '', 'ABC', ''],
      );

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result).toMatchObject({ successful: 1, existing: 12, failed: 1 });
      // New, and Bad, which the model refuses.
      expect(create).toHaveBeenCalledTimes(2);
      expect(result.logs.value).toEqual([
        '12 résztvevő már szerepelt, változatlanul: '
          + 'Old 1, Old 2, Old 3, Old 4, Old 5, Old 6, Old 7, Old 8, Old 9, Old 10 és még 2.',
        '15. sor (Bad): a belépőkód nem 111-2222-333 alakú.',
      ]);
      expect(result.export_table.map(row => row[0])).toEqual(['New']);
    });

    it('is recognised from its own identifiers too, as an export fed back is', async () => {
      const there = liveTeam('Alpha');
      live = [there];
      tsv(['Alpha', C, 'a@b.com', '', there.teamId, there.joinCode, there.credentials]);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result).toMatchObject({ successful: 0, existing: 1, failed: 0 });
    });

    // The name says one team and the identifier another, which a re-run does
    // not explain: this is a row to look at, so it stays on its own line.
    it('fails a row whose identifiers are not that team\'s', async () => {
      live = [liveTeam('Alpha')];
      tsv(['Alpha', C, 'a@b.com', '', '', '999-9999-999', '']);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result).toMatchObject({ successful: 0, existing: 0, failed: 1 });
      expect(result.logs.value).toEqual(['2. sor (Alpha): már van ilyen nevű résztvevő, de más belépőkód értékkel.']);
    });

    // A bad import is fixed by importing the corrected file: its values win.
    describe('takes the file\'s values', () => {
      // `update` runs the model's validators and then reaches the database:
      // this stands in for the second half, as `create` above does.
      let update: MockInstance;
      beforeEach(() => {
        update = vi.spyOn(TeamModel.prototype, 'update').mockImplementation(async function (
          this: TeamModel, values: Partial<TeamModel>) {
          this.set(values);
          await this.validate();
          return this;
        } as unknown as TeamModel['update']);
      });

      it('and updates the team where they differ', async () => {
        const alpha = liveTeam('Alpha');
        live = [alpha, liveTeam('Beta')];
        tsv(['Alpha', C, 'new@b.com', '', '', '', ''], ['Beta', C, 'a@b.com', '', '', '', '']);

        const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

        expect(result).toMatchObject({ successful: 0, existing: 2, updated: 1, failed: 0 });
        expect(create).not.toHaveBeenCalled();
        expect(alpha.email).toBe('new@b.com');
        expect(result.logs.value).toEqual([
          '1 résztvevő már szerepelt, a fájl szerint frissült: Alpha.',
          '1 résztvevő már szerepelt, változatlanul: Beta.',
        ]);
      });

      it('and a blank cell clears the field', async () => {
        const alpha = liveTeam('Alpha');
        live = [alpha];
        tsv(['Alpha', C, '', '', '', '', '']);

        await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

        expect(alpha.email).toBe('');
      });

      // A list of names and competitions says nothing about anyone's email.
      it('but leaves a field the file has no column for', async () => {
        live = [liveTeam('Alpha')];
        holds(`Teamname\tCompetition\nAlpha\t${C}\n`);

        const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

        expect(update).not.toHaveBeenCalled();
        expect(result).toMatchObject({ existing: 1, updated: 0 });
      });

      it('and fails a row whose value the model refuses, keeping the team as it was', async () => {
        const alpha = liveTeam('Alpha');
        live = [alpha];
        tsv(['Alpha', C, `${'a'.repeat(250)}@b.com`, '', '', '', '']);

        const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

        expect(result).toMatchObject({ existing: 0, updated: 0, failed: 1 });
        expect(result.logs.value).toEqual(['2. sor (Alpha): az Email túl hosszú (legfeljebb 255 karakter).']);
      });

      // Other holds the organisers' notes and the admin routes' audit trail.
      it('except Other, which the file never overwrites', async () => {
        const alpha = liveTeam('Alpha', { other: 'prevrelayid:abc' });
        live = [alpha];
        tsv(['Alpha', C, 'a@b.com', 'from the file', '', '', '']);

        await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

        expect(update).not.toHaveBeenCalled();
        expect(alpha.other).toBe('prevrelayid:abc');
      });

      it('and its start window, either column setting both', async () => {
        const alpha = liveTeam('Alpha', { startOpensAt: '2001-01-01T00:00Z', startClosesAt: '2002-01-01T00:00Z' });
        live = [alpha];
        holds(`Teamname\tCompetition\tOpens At\nAlpha\t${C}\t2026-11-21T15:00+01:00\n`);

        const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

        expect(result).toMatchObject({ existing: 1, updated: 1 });
        expect([alpha.startOpensAt, alpha.startClosesAt]).toEqual(['2026-11-21T15:00+01:00', null]);
      });

      it('and blank window cells take the team\'s own window away', async () => {
        const alpha = liveTeam('Alpha', { startOpensAt: '2001-01-01T00:00Z' });
        live = [alpha];
        holds(`Teamname\tCompetition\tOpens At\tCloses At\nAlpha\t${C}\t\t\n`);

        await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

        expect(alpha.startOpensAt).toBeNull();
      });

      // A window the admin page set stays, unless the file says otherwise.
      it('but leaves the window when the file has neither column', async () => {
        live = [liveTeam('Alpha', { startOpensAt: '2001-01-01T00:00Z' })];
        tsv(['Alpha', C, 'a@b.com', '', '', '', '']);

        const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

        expect(update).not.toHaveBeenCalled();
        expect(result.logs.value).toEqual(['1 résztvevő már szerepelt, változatlanul: Alpha.']);
      });
    });

    // A team name is unique within its competition only, and teams are not
    // linked across competitions.
    it('is not a team of the same name in another competition', async () => {
      live = [liveTeam('Alpha', { competitionId: D })];
      tsv(['Alpha', C, 'a@b.com', '', '', '', '']);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result).toMatchObject({ successful: 1, existing: 0, failed: 0 });
      expect(create.mock.calls[0][0]).toMatchObject({ teamName: 'Alpha', competitionId: C });
    });

    // Two rows of one file naming the same team are a mistake in the file,
    // not a re-run, so the second still fails.
    it('is not a team the same file added a line earlier', async () => {
      tsv(['Twice', C, '', '', '', '', ''], ['Twice', C, '', '', '', '', '']);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result).toMatchObject({ successful: 1, existing: 0, failed: 1 });
    });
  });

  // What a teacher's import is held to (#573).
  describe('with limits', () => {
    it('reads the name and the competition alone, leaving every other column out without a word', async () => {
      const there = TeamModel.build({
        teamName: 'Alpha', competitionId: C, email: 'alpha@example.com', other: '', pageState: 'HOME',
        teamId: TEAM_ID, joinCode: JOIN_CODE, credentials: CREDENTIALS, relayMatchID: null, strategyMatchID: null,
      });
      live = [there];
      tsv(
        ['Alpha', C, '', '', 'other-id', '', ''],
        ['Beta', C, 'beta@example.com', 'megjegyzés', '', '999-9999-999', ''],
      );

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource,
        { nameAndCompetitionOnly: true });

      expect(result).toMatchObject({ successful: 1, existing: 1, updated: 0, failed: 0 });
      expect(result.logs.value).toEqual(['1 résztvevő már szerepelt, változatlanul: Alpha.']);
      const [beta] = result.export_table;
      expect(beta[0]).toBe('Beta');
      // Email and Other, blank; the join code, the server's; Credentials,
      // blank: the team's browser gets them at login.
      expect([beta[2], beta[3], beta[6]]).toEqual(['', '', '']);
      expect(beta[5]).not.toBe('999-9999-999');
    });

    it('adds no more new teams than it may, and refuses the rest by line', async () => {
      tsv(['One', C, '', '', '', '', ''], ['Two', C, '', '', '', '', ''], ['Three', C, '', '', '', '', '']);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource, { newTeams: 2 });

      expect(create).toHaveBeenCalledTimes(2);
      expect(result).toMatchObject({ successful: 2, failed: 1 });
      expect(result.logs.value).toEqual(['4. sor (Three): legfeljebb 2 új résztvevő kerülhet be, ez már nem fér el.']);
    });
  });

  describe('a join code the server draws', () => {
    // As postgres refuses a code another team holds.
    const repeated = () => new UniqueConstraintError({
      errors: [{ message: 'JoinCode already exists.', path: 'joinCode', validatorKey: 'not_unique' } as ValidationErrorItem],
    });

    it('is drawn again where it repeats another team\'s', async () => {
      const codes: string[] = [];
      create.mockImplementation(async (values: TeamModel) => {
        codes.push(values.joinCode);
        if (codes.length === 1) throw repeated();
        return TeamModel.build(values);
      });
      tsv(['Alpha', C, '', '', '', '', '']);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(result).toMatchObject({ successful: 1, failed: 0 });
      expect(codes).toHaveLength(2);
      expect(codes[1]).not.toBe(codes[0]);
      expect(result.export_table[0][5]).toBe(codes[1]);
    });

    it('fails its row after five draws in a row repeat, and a code the file gives is never drawn again', async () => {
      create.mockImplementation((async () => { throw repeated(); }));
      tsv(['Alpha', C, '', '', '', '', ''], ['Beta', C, '', '', '', '111-2222-333', '']);

      const result = await import_teams_from_file(teams, 'dummy_file.tsv', registry.competitionSource);

      expect(create).toHaveBeenCalledTimes(5 + 1);
      expect(result).toMatchObject({ successful: 0, failed: 2 });
      expect(result.logs.value).toEqual([
        '2. sor (Alpha): már van ilyen belépőkódú résztvevő.',
        '3. sor (Beta): már van ilyen belépőkódú résztvevő.',
      ]);
    });
  });

  // The caller's shell redirects stdout into the export file, so nothing but
  // the export may reach it (#784).
  it('writes the export alone to stdout, as UTF-8 Excel recognises, header first', async () => {
    tsv(['Test Team', C, '', '', '', '', '']);
    const stdout = vi.spyOn(process.stdout, 'write')
      .mockImplementation(((_: string, done: (error?: Error | null) => void) => { done(); return true; }) as typeof process.stdout.write);
    const stderr = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    await import_teams_from_file_locally(teams, 'dummy_file.tsv', registry.competitionSource);

    expect(stdout).toHaveBeenCalledTimes(1);
    expect(String(stdout.mock.calls[0][0])).toMatch(/^\uFEFFNév\tVerseny\t[^\n]*\nTest Team\t[^\n]*\n$/);
    expect(stderr).toHaveBeenCalledWith(expect.stringMatching(/^Összesen 1 résztvevő került be/));
  });
});
