import { codeHash } from './codes.ts';
import { buildTeamsFile, parseTeamsFile } from './teams_file.ts';

const pepper = 'p'.repeat(32);
const header = 'Teamname\tCompetition\tEmail\tOther\tID\tLogin Code\tCredentials\tOpens At\tCloses At';
const row = (name: string, id: string, code: string, competition = 'klmgbpb334--minta-teljes') =>
  `${name}\t${competition}\ta@b.com\tx\t${id}\t${code}\t\t\t`;

describe('buildTeamsFile', () => {
  it('keys each team by its hashed code, and holds no code', () => {
    const { file, errors } = buildTeamsFile(`${header}\r\n${row('Egy', 'id-1', '111-2222-333')}\r\n\r\n`, pepper);
    expect(errors).toEqual([]);
    expect(file.teams).toEqual({
      [codeHash(pepper, '111-2222-333')]: { teamId: 'id-1', teamName: 'Egy', competitionId: 'klmgbpb334--minta-teljes' },
    });
    expect(JSON.stringify(file)).not.toContain('111-2222-333');
  });

  it('finds the columns by header, whatever their order and case', () => {
    const { file, errors } = buildTeamsFile('login code\tid\tcompetition\tteamname\n111 2222 333\tid-1\tc-1\tEgy\n', pepper);
    expect(errors).toEqual([]);
    expect(Object.values(file.teams)).toEqual([{ teamId: 'id-1', teamName: 'Egy', competitionId: 'c-1' }]);
  });

  it('refuses the original TSV, whose rows have no ID or code yet', () => {
    const { errors } = buildTeamsFile(`${header}\n${row('Egy', '', '')}\n${row('Kettő', 'id-2', '111-2222-333', '20 online C')}`, pepper);
    expect(errors).toEqual([
      expect.stringMatching(/^2\. sor: a Login Code/),
      expect.stringMatching(/^3\. sor: a Competition/),
    ]);
  });

  it('refuses a code or an ID given twice, without naming the code', () => {
    const { errors } = buildTeamsFile(
      [header, row('A', 'id-1', '111-2222-333'), row('B', 'id-2', '1112222333'), row('C', 'id-1', '444-5555-666')].join('\n'), pepper);
    expect(errors).toEqual([expect.stringMatching(/^3\. sor: ez a belépőkód/), expect.stringMatching(/^4\. sor: ez az ID/)]);
    expect(errors.join()).not.toContain('2222');
  });

  it('refuses a header without the needed columns', () => {
    expect(buildTeamsFile('Teamname\tCompetition\n', pepper).errors).toEqual([expect.stringContaining('ID, Login Code')]);
  });

  it('round-trips through parseTeamsFile', () => {
    const { file } = buildTeamsFile(`${header}\n${row('Egy', 'id-1', '111-2222-333')}`, pepper);
    expect(parseTeamsFile(JSON.stringify(file))).toEqual(file);
  });
});

describe('parseTeamsFile', () => {
  it('refuses what is not a teams file', () => {
    for (const text of ['[]', '{"version":2,"teams":{}}', `{"version":1,"teams":{"abc":{}}}`,
      `{"version":1,"teams":{"${'a'.repeat(64)}":{"teamId":"../x","teamName":"","competitionId":"c"}}}`,
      `{"version":1,"teams":{"${'a'.repeat(64)}":{"teamId":"..","teamName":"","competitionId":"c"}}}`,
      `{"version":1,"teams":{"${'a'.repeat(64)}":{"teamId":"t","teamName":"","competitionId":"."}}}`]) {
      expect(() => parseTeamsFile(text)).toThrow(/teams\.json/);
    }
  });
});
