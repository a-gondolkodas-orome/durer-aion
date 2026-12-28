import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { CompetitionConfig } from 'schemas';
import { buildTeamsFile } from '../teams_file.ts';
import { completedList, completeTeams, endsAnotherRound, lockedOut, readRound, teamRecords } from './prepare.ts';

const C = 'testroundc--99-online-c';
const competitions = [
  { id: C, languages: ['hu'], metadata: { kind: 'competition', edition: 99, round: 'online', category: 'C' } },
] as unknown as CompetitionConfig[];
const pepper = 'p'.repeat(32);
const round = readRound('2026-online', '2026-11-20T15:00+01:00', '2026-11-20T19:00+01:00');

let directory: string;
beforeEach(() => { directory = mkdtempSync(join(tmpdir(), 'backup-teams-')); });
afterEach(() => { rmSync(directory, { recursive: true }); });

function file(name: string, text: string) {
  const path = join(directory, name);
  writeFileSync(path, text);
  return path;
}
const complete = (list: string, completed?: string, print = vi.fn()) => completeTeams(list, completed, competitions, print);

describe('completeTeams', () => {
  it('gives each team of a registration list its ID and code, by the competition\'s name', async () => {
    const teams = await complete(file('list.csv', 'Teamname;Competition\nEgy;99 online C\nKettő;99. online c\n'));
    expect(teams.map(({ teamName, competitionId }) => [teamName, competitionId])).toEqual([['Egy', C], ['Kettő', C]]);
    for (const { joinCode } of teams) expect(joinCode).toMatch(/^\d{3}-\d{4}-\d{3}$/);
    expect(new Set(teams.map(({ teamId }) => teamId)).size).toBe(2);
  });

  it('keeps every code when the list is given again, grown or with the late teams alone', async () => {
    const completed = file('done.tsv', completedList(await complete(file('a.csv', 'Teamname,Competition\nEgy,99 online C\nKettő,99 online C\n'))));
    const before = await complete(completed);
    for (const list of ['Egy,99 online C\nKettő,99 online C\nHárom,99 online C\n', 'Három,99 online C\n']) {
      const after = await complete(file('b.csv', `Teamname,Competition\n${list}`), completed);
      expect(after.map(({ teamName }) => teamName)).toEqual(['Egy', 'Kettő', 'Három']);
      expect(after.slice(0, 2).map(({ joinCode, teamId, credentials }) => [joinCode, teamId, credentials]))
        .toEqual(before.map(({ joinCode, teamId, credentials }) => [joinCode, teamId, credentials]));
    }
  });

  it('writes a completed list that reads back the same, window and notes included', async () => {
    const text = completedList(await complete(file('a.tsv',
      'Teamname\tCompetition\tEmail\tOther\tOpens At\tCloses At\n"Pi"\t99 online C\ta@b.hu\tx y\t2026-11-21T15:00+01:00\t2026-11-21T17:00+01:00\n')));
    const again = await complete(file('done.tsv', text));
    expect(completedList(again)).toBe(text);
    expect(teamRecords(again, round)[0]).toMatchObject(
      { teamName: '"Pi"', window: { opensAt: '2026-11-21T15:00+01:00', closesAt: '2026-11-21T17:00+01:00' } });
  });

  it.each([
    ['a competition the backup page does not have', 'Egy,98 online C'],
    ['a name twice', 'Egy,99 online C\nEgy,99 online C'],
  ])('refuses the whole list for %s', async (_, rows) => {
    const print = vi.fn();
    await expect(complete(file('a.csv', `Teamname,Competition\nJó,99 online C\n${rows}\n`), undefined, print)).rejects.toThrow(/semmi sem/);
    expect(print).toHaveBeenCalledWith(expect.stringContaining('(Egy)'));
  });

  it('refuses a code or an ID the live server\'s database would', async () => {
    const id = '8eae8669-125c-42e5-8b49-89afbac31679';
    for (const rows of [`A,99 online C,${id},111-2222-333\nB,99 online C,,111-2222-333`, `A,99 online C,no-uuid,111-2222-333`,
      `A,99 online C,,1112222333`, `A,99 online C,${id},\nB,99 online C,${id},`]) {
      await expect(complete(file('a.csv', `Teamname,Competition,ID,Login Code\n${rows}\n`))).rejects.toThrow(/1 sor hibás/);
    }
  });

  it('refuses a list with no team or no header', async () => {
    for (const text of ['Teamname,Competition\n', 'Egy,99 online C\n']) {
      await expect(complete(file('a.csv', text))).rejects.toThrow(/egy résztvevő sincs/);
    }
  });
});

describe('teamRecords', () => {
  it('keeps a team\'s login open to the end of the round, however early its own start window closes', async () => {
    const teams = await complete(file('a.csv', 'Teamname,Competition,Opens At,Closes At\n'
      + 'Egy,99 online C,2026-11-20T15:00+01:00,2026-11-20T15:30+01:00\n'
      + 'Késő,99 online C,2026-11-21T15:00+01:00,2026-11-21T17:00+01:00\n'
      + 'Teszt,99 online C,2001-01-01T00:00Z,\nTöbbi,99 online C,,\n'));
    expect(teamRecords(teams, round).map(({ window }) => window)).toEqual([
      { opensAt: '2026-11-20T15:00+01:00', closesAt: round.window.closesAt },
      { opensAt: '2026-11-21T15:00+01:00', closesAt: '2026-11-21T17:00+01:00' },
      { opensAt: '2001-01-01T00:00Z' },
      undefined,
    ]);
  });
});

describe('endsAnotherRound', () => {
  it('is another round that has not closed yet, whether it has opened or not', () => {
    const closes = Date.parse(round.window.closesAt);
    const rehearsal = { ...round, name: 'rehearsal' };
    expect([closes - 7 * 86400_000, closes - 1, closes].map(now => endsAnotherRound(round, rehearsal, now))).toEqual([true, true, false]);
    expect(endsAnotherRound(round, round, closes - 1)).toBe(false);
  });
});

describe('lockedOut', () => {
  it('names the teams whose codes a list made without the completed one would change', async () => {
    const list = file('a.csv', 'Teamname,Competition\nEgy,99 online C\n');
    const first = await complete(list);
    const stored = buildTeamsFile(round, teamRecords(first, round), pepper);
    const grown = await complete(file('b.csv', 'Teamname,Competition\nKettő,99 online C\n'), file('done.tsv', completedList(first)));
    expect(lockedOut(stored, buildTeamsFile(round, teamRecords(grown, round), pepper))).toEqual([]);
    const elsewhere = buildTeamsFile(round, teamRecords(await complete(list), round), pepper);
    expect(lockedOut(stored, elsewhere)).toEqual(['Egy']);
    expect(lockedOut(stored, { ...elsewhere, round: { ...round, name: '2027-online' } })).toEqual([]);
  });
});

describe('readRound', () => {
  it('refuses a name that is no folder, and a window with no time zone or the wrong way round', () => {
    const [opens, closes] = [round.window.opensAt, round.window.closesAt];
    const refused: [string | undefined, string | undefined, string | undefined][] = [
      [undefined, opens, closes], ['a/b', opens, closes], ['..', opens, closes],
      ['r', '2026-11-20T15:00', closes], ['r', opens, undefined], ['r', closes, opens],
    ];
    for (const [name, from, until] of refused) expect(() => readRound(name, from, until)).toThrow(/--/);
  });
});
