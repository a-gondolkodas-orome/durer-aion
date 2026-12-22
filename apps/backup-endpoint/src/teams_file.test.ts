import { isOpen, parseTeamsFile, type Round } from './teams_file.ts';

const round: Round = { name: '2026-online', window: { opensAt: '2026-11-20T15:00+01:00', closesAt: '2026-11-20T19:00+01:00' } };
const team = { teamId: 'id-1', teamName: 'Egy', competitionId: 'c-1' };

describe('parseTeamsFile', () => {
  const hash = 'a'.repeat(64);

  it('reads the round and its teams, a team\'s own window included', () => {
    const file = { version: 1, round, teams: { [hash]: team, ['b'.repeat(64)]: { ...team, window: { opensAt: '2026-11-21T15:00+01:00' } } } };
    expect(parseTeamsFile(JSON.stringify(file))).toEqual(file);
  });

  it.each([
    ['no object', []],
    ['another version', { version: 2, round, teams: {} }],
    ['no round', { version: 1, teams: {} }],
    ['a round name that leaves its folder', { version: 1, round: { ...round, name: '..' }, teams: {} }],
    ['a round with a slash', { version: 1, round: { ...round, name: 'a/b' }, teams: {} }],
    ['a round that never closes', { version: 1, round: { ...round, window: { opensAt: round.window.opensAt } }, teams: {} }],
    ['a window with no time zone', { version: 1, round: { ...round, window: { ...round.window, opensAt: '2026-11-20T15:00' } }, teams: {} }],
    ['a window that ends before it starts', { version: 1, round: { ...round, window: { ...round.window, closesAt: round.window.opensAt } }, teams: {} }],
    ['a key that is no hash', { version: 1, round, teams: { abc: team } }],
    ['a team id of dots', { version: 1, round, teams: { [hash]: { ...team, teamId: '..' } } }],
    ['a competition id of dots', { version: 1, round, teams: { [hash]: { ...team, competitionId: '.' } } }],
    ['a team with a broken window', { version: 1, round, teams: { [hash]: { ...team, window: {} } } }],
  ])('refuses %s', (_, file) => {
    expect(() => parseTeamsFile(JSON.stringify(file))).toThrow(/teams\.json/);
  });
});

describe('isOpen', () => {
  it('opens at opensAt and is closed from closesAt on', () => {
    const [opens, closes] = [Date.parse(round.window.opensAt), Date.parse(round.window.closesAt)];
    expect([opens - 1, opens, closes - 1, closes].map(now => isOpen(round.window, now))).toEqual([false, true, true, false]);
    expect(isOpen({ opensAt: round.window.opensAt }, closes)).toBe(true);
  });
});
