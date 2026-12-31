import { bankFile } from './bank-from-bundle';
import { updateBank } from './bank-update';
import type { Bundle } from './bundle';
import type { Bank } from './registry';

const VALTO = 'aaaaaaaaaa--valto';
const EGY = 'pppppppppp--egy';
const KETTO = 'qqqqqqqqqq--ketto';
const UJ = 'rrrrrrrrrr--uj';

const text = (problemText: string, answer = 1) => ({ answer, content: { hu: { problemText } } });
const relay = (...problems: [string, number][]): Bank['competitions'][string] => ({
  languages: ['hu'],
  relay: { durationMinutes: 60, problems: problems.map(([problemId, points]) => ({ problemId, points })) },
  metadata: { kind: 'other', label: { hu: 'Próba' } },
});
const bundle = (competitions: Bank['competitions'], problems: Bank['problems'] = {}): Bundle =>
  ({ format: 'durer-competitions', version: 1, competitions, problems });

const BANK: Bank = {
  competitions: { [VALTO]: relay([EGY, 3], [KETTO, 4]) },
  problems: { [EGY]: text('Mennyi 1?'), [KETTO]: text('Mennyi 2?', 2) },
};
const SOURCE = bankFile(BANK);
const update = (from: Bundle, ids: string[] = [], others: [string, Bank][] = []) =>
  updateBank(SOURCE, new Map([['proba', BANK], ...others]), 'proba', from, ids);

/** The lines of `after` not in `before`, and those of `before` not in `after`. */
function changedLines(after: string, before = SOURCE) {
  const [was, is] = [before.split('\n'), after.split('\n')];
  return { gone: was.filter(line => !is.includes(line)), come: is.filter(line => !was.includes(line)) };
}

describe('updateBank', () => {
  it('carries in one edited problem, whose competition the bundle leaves out, and touches nothing else', () => {
    const { source, changed, added } = update(bundle({}, { [EGY]: text('Mennyi "$&", \'most\'\n\\frac?', 12) }));
    expect({ changed, added }).toEqual({ changed: [EGY], added: [] });
    expect(changedLines(source)).toEqual({
      gone: ['    answer: 1,', '        problemText: "Mennyi 1?",'],
      come: ['    answer: 12,', String.raw`        problemText: "Mennyi \"$&\", 'most'\n\\frac?",`],
    });
  });

  it('takes a problem new in a relay, and names the one the relay dropped', () => {
    const { source, added, dropped } = update(bundle({ [VALTO]: relay([UJ, 2], [EGY, 3]) }, { [UJ]: text('Új?') }));
    expect({ added, dropped }).toEqual({ added: [UJ], dropped: [KETTO] });
    expect(source).toBe(bankFile({ competitions: { [VALTO]: relay([UJ, 2], [EGY, 3]) }, problems: { ...BANK.problems, [UJ]: text('Új?') } }));
  });

  it('adds a competition only when it is named, and says what it left out and which bank holds it', () => {
    const others: [string, Bank][] = [['regi', { competitions: {}, problems: { 'ssssssssss--regi': text('Régi?') } }]];
    const added = relay(['ssssssssss--regi', 3], [UJ, 3]);
    const from = bundle({ 'bbbbbbbbbb--uj': added }, { 'ssssssssss--regi': text('Régi, javítva?'), [UJ]: text('Új?') });
    expect(update(from, [], others)).toMatchObject({
      source: SOURCE, added: [],
      left: [{ id: 'bbbbbbbbbb--uj' }, { id: 'ssssssssss--regi', bank: 'regi' }, { id: UJ }],
    });
    const taken = update(from, ['bbbbbbbbbb--uj'], others);
    expect(taken).toMatchObject({ added: ['bbbbbbbbbb--uj', UJ], left: [{ id: 'ssssssssss--regi', bank: 'regi' }] });
    expect(taken.source).toBe(bankFile({
      competitions: { ...BANK.competitions, 'bbbbbbbbbb--uj': added }, problems: { ...BANK.problems, [UJ]: text('Új?') },
    }));
  });
});
