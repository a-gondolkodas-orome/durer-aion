import { exportTeamsTsv, type ExportedTeam } from './team_export';

const team = (teamName: string, competitionId: string, n: number): ExportedTeam =>
  ({ teamName, competitionId, teamId: `id-${n}`, joinCode: `111-2222-${String(n).padStart(3, '0')}` });

describe('exportTeamsTsv', () => {
  it('writes every team of the named competitions, and no other', () => {
    const { tsv, counts, errors } = exportTeamsTsv(
      [team('Beta', 'c-1', 2), team('Tanári', 'teacher-x', 3), team('Alfa', 'c-1', 1), team('Gamma', 'c-2', 4)],
      ['c-1', 'c-2']);
    expect(errors).toEqual([]);
    expect(tsv).toBe([
      'Teamname\tCompetition\tID\tLogin Code',
      'Alfa\tc-1\tid-1\t111-2222-001',
      'Beta\tc-1\tid-2\t111-2222-002',
      'Gamma\tc-2\tid-4\t111-2222-004',
      '',
    ].join('\n'));
    expect([...counts]).toEqual([['c-1', 2], ['c-2', 1]]);
  });

  it('refuses a competition with no team, which is most likely a mistyped id', () => {
    expect(exportTeamsTsv([team('Alfa', 'c-1', 1)], ['c-1', 'c-l']).errors)
      .toEqual([expect.stringContaining('c-l')]);
  });

  it('refuses a name the TSV cannot carry', () => {
    const { tsv, errors } = exportTeamsTsv([team('Al\tfa', 'c-1', 1)], ['c-1']);
    expect(errors).toEqual([expect.stringContaining('id-1'), expect.stringContaining('c-1')]);
    expect(tsv).not.toContain('Al');
  });
});
