import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { bankFile, BANKS } from './bank-from-bundle';
import { updateBank, writeUpdate } from './bank-update';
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

  it('keeps the order of the bank\'s keys, as the database keeps none', () => {
    const { languages, metadata } = BANK.competitions[VALTO];
    const problems = [{ points: 5, problemId: EGY }, { points: 4, problemId: KETTO }];
    const { source } = update(bundle({ [VALTO]: { metadata, relay: { problems, durationMinutes: 60 }, languages } }));
    expect(source).toBe(SOURCE.replace('points: 3', 'points: 5'));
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

  it('adds to a bank with no problems yet', () => {
    const empty: Bank = { competitions: { [VALTO]: { ...relay(), relay: undefined } }, problems: {} };
    const from = bundle({ [VALTO]: relay([UJ, 3]) }, { [UJ]: text('Új?') });
    const source = bankFile({ ...empty, competitions: { [VALTO]: { languages: ['hu'], metadata: relay().metadata } } });
    expect(updateBank(source, new Map([['ures', empty]]), 'ures', from).source).toContain(`= {\n  '${UJ}': {\n    answer: 1,`);
  });

  it('leaves out a start window, which is the server\'s own, and says so', () => {
    const startWindow = { opensAt: '2026-11-20T15:00+01:00' };
    const windowed = bundle({ [VALTO]: { ...BANK.competitions[VALTO], startWindow } });
    expect(update(windowed)).toMatchObject({ source: SOURCE, changed: [], windows: [VALTO] });
  });

  it('refuses a relay naming a problem no one holds, a competition the bundle lacks, and one a bank holds', () => {
    expect(() => update(bundle({ [VALTO]: relay(['nnnnnnnnnn--nincs', 3]) })))
      .toThrow('A relay names the problem nnnnnnnnnn--nincs, which neither the bundle nor a bank holds');
    expect(() => update(bundle({}), ['nnnnnnnnnn--nincs'])).toThrow('The bundle holds no competition nnnnnnnnnn--nincs');
    expect(() => update(bundle({}), [VALTO])).toThrow(`proba holds ${VALTO} already`);
  });
});

describe('writeUpdate', () => {
  let directory: string;
  let bundlePath: string;
  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'bank-update-'));
    bundlePath = join(directory, 'bundle.json');
  });
  afterEach(() => { rmSync(directory, { recursive: true, force: true }); });

  it('writes the bank, and says what it changed', async () => {
    writeFileSync(join(directory, 'proba.ts'), SOURCE);
    writeFileSync(bundlePath, JSON.stringify(bundle({}, { [EGY]: text('Mennyi 3?', 3) })));
    expect(await writeUpdate(bundlePath, 'proba', [], directory)).toContain(`Changed:\n  ${EGY}`);
    expect(readFileSync(join(directory, 'proba.ts'), 'utf8')).toContain('problemText: "Mennyi 3?"');
  });

  it('refuses a bank that does not exist', async () => {
    writeFileSync(bundlePath, JSON.stringify(bundle({})));
    await expect(writeUpdate(bundlePath, 'nincs', [], directory)).rejects.toThrow('There is no bank nincs');
  });

  // An entry is found by the banks' layout, which nothing else holds them to.
  it('can edit every competition and problem of every bank there is', async () => {
    const banks = new Map<string, Bank>();
    for (const file of readdirSync(BANKS)) banks.set(file, await import(join(BANKS, file)) as Bank);
    for (const [file, { competitions, problems }] of banks) {
      const edited: Bank = {
        competitions: Object.fromEntries(Object.entries(competitions).map(([id, each]) => [id, { ...each, languages: ['en'] }])),
        problems: Object.fromEntries(Object.entries(problems).map(([id, each]) => [id, { ...each, answer: 98765 }])),
      };
      const { source } = updateBank(readFileSync(join(BANKS, file), 'utf8'), banks, file, bundle(edited.competitions, edited.problems));
      writeFileSync(join(directory, file), source);
      const written = await import(join(directory, file)) as Bank;
      expect({ competitions: written.competitions, problems: written.problems }).toEqual(edited);
    }
  }, 60_000);
});
