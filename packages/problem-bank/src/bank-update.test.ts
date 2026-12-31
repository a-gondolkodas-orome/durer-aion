import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { BANKS, bankFile } from './bank-from-bundle';
import { updateBank, writeUpdate } from './bank-update';
import type { Bundle } from './bundle';
import type { Bank } from './registry';

const VALTO = 'aaaaaaaaaa--valto';
const SOURCE = `import type { CompetitionBank, ProblemBank } from '../src/sources';

// The round's own comment.
export const competitions: CompetitionBank = {
  '${VALTO}': {
    languages: ['hu'],
    relay: {
      durationMinutes: 60,
      problems: [
        { problemId: 'pppppppppp--egy', points: 3 },
        // The hard one.
        { problemId: 'qqqqqqqqqq--ketto', points: 4 },
      ],
    },
    metadata: { kind: 'other', label: { hu: 'Próba' } },
  },
};

export const problems: ProblemBank = {
  // From an old round.
  'pppppppppp--egy': {
    answer: 1,
    content: {
      hu: {
        problemText: 'Mennyi 1?',
        imageUrl: 'https://images.example/1.svg',
      },
    },
  },
  'qqqqqqqqqq--ketto': { answer: 2, content: { hu: { problemText: 'Mennyi $\\\\frac42$?' } } },
};
`;

const text = (problemText: string, answer = 1) => ({ answer, content: { hu: { problemText } } });
const relay = (...problems: [string, number][]): Bank['competitions'][string] => ({
  // In another order than the bank's: jsonb keeps none.
  metadata: { label: { hu: 'Próba' }, kind: 'other' },
  relay: { problems: problems.map(([problemId, points]) => ({ points, problemId })), durationMinutes: 60 },
  languages: ['hu'],
});
const bundle = (competitions: Bank['competitions'], problems: Bank['problems'] = {}): Bundle =>
  ({ format: 'durer-competitions', version: 1, competitions, problems });
const update = (from: Bundle, ids: string[] = [], others: [string, string][] = []) =>
  updateBank(new Map([['proba', SOURCE], ...others]), 'proba', from, ids);

/** The lines of `after` not in SOURCE, and those of SOURCE not in `after`. */
function changedLines(after: string) {
  const [was, is] = [SOURCE.split('\n'), after.split('\n')];
  return { gone: was.filter(line => !is.includes(line)), come: is.filter(line => !was.includes(line)) };
}

describe('updateBank', () => {
  it('carries in one edited problem, whose competition the bundle leaves out, and touches nothing else', () => {
    const edited = { answer: 12, content: { hu: { problemText: "Mennyi \"12\", 'most'\n\\frac?", imageUrl: 'https://images.example/1.svg' } } };
    const { source, changed, added } = update(bundle({}, { 'pppppppppp--egy': edited }));
    expect({ changed, added }).toEqual({ changed: ['pppppppppp--egy'], added: [] });
    expect(changedLines(source)).toEqual({
      gone: ['    answer: 1,', "        problemText: 'Mennyi 1?',"],
      come: ['    answer: 12,', "        problemText: 'Mennyi \"12\", \\'most\\'\\n\\\\frac?',"],
    });
  });

  it('leaves the source as it is for a copy that differs only in the order of its keys', () => {
    const { source, changed } = update(bundle({ [VALTO]: relay(['pppppppppp--egy', 3], ['qqqqqqqqqq--ketto', 4]) }));
    expect(source).toBe(SOURCE);
    expect(changed).toEqual([]);
  });

  it('removes a field and adds a language', () => {
    const { source } = update(bundle({}, {
      'pppppppppp--egy': { answer: 1, content: { hu: { problemText: 'Mennyi 1?' }, en: { problemText: 'What is 1?' } } },
    }));
    expect(changedLines(source)).toEqual({
      gone: ["        imageUrl: 'https://images.example/1.svg',"],
      come: ['      en: {', "        problemText: 'What is 1?',"],
    });
  });

  it('keeps the quotes a string had', () => {
    const quoted = SOURCE.replace("'Mennyi 1?'", '"Mennyi 1?"');
    const from = bundle({}, { 'pppppppppp--egy': text('Mennyi "2"?') });
    expect(updateBank(new Map([['proba', quoted]]), 'proba', from).source).toContain('problemText: "Mennyi \\"2\\"?"');
  });

  it('changes points in place, keeping the comment between a relay\'s entries', () => {
    const { source } = update(bundle({ [VALTO]: relay(['pppppppppp--egy', 5], ['qqqqqqqqqq--ketto', 4]) }));
    expect(changedLines(source)).toEqual({
      gone: ["        { problemId: 'pppppppppp--egy', points: 3 },"],
      come: ["        { problemId: 'pppppppppp--egy', points: 5 },"],
    });
  });

  it('takes a problem new in a relay, and names the one the relay dropped', () => {
    const { source, added, dropped } = update(bundle(
      { [VALTO]: relay(['rrrrrrrrrr--uj', 2], ['pppppppppp--egy', 3]) }, { 'rrrrrrrrrr--uj': text('Új?') },
    ));
    expect({ added, dropped }).toEqual({ added: ['rrrrrrrrrr--uj'], dropped: ['qqqqqqqqqq--ketto'] });
    expect(source).toContain("  'rrrrrrrrrr--uj': {\n    answer: 1,\n    content: {\n      hu: {\n        problemText: 'Új?',\n");
    expect(source.indexOf("problemId: 'rrrrrrrrrr--uj'")).toBeLessThan(source.indexOf("problemId: 'pppppppppp--egy'"));
  });

  it('adds a competition only when it is named, and says what it left out and which bank holds it', () => {
    const other = bankFile({ competitions: {}, problems: { 'ssssssssss--regi': text('Régi?') } });
    const from = bundle(
      { 'bbbbbbbbbb--uj': relay(['ssssssssss--regi', 3], ['rrrrrrrrrr--uj', 3]) },
      { 'ssssssssss--regi': text('Régi, javítva?'), 'rrrrrrrrrr--uj': text('Új?') },
    );
    expect(update(from, [], [['regi', other]])).toMatchObject({
      source: SOURCE, added: [],
      left: [{ id: 'bbbbbbbbbb--uj', bank: undefined }, { id: 'ssssssssss--regi', bank: 'regi' }, { id: 'rrrrrrrrrr--uj', bank: undefined }],
    });
    expect(update(from, ['bbbbbbbbbb--uj'], [['regi', other]])).toMatchObject({
      added: ['bbbbbbbbbb--uj', 'rrrrrrrrrr--uj'], left: [{ id: 'ssssssssss--regi', bank: 'regi' }],
    });
  });

  it('refuses a relay naming a problem no one holds, a competition the bundle lacks, and one a bank holds', () => {
    expect(() => update(bundle({ [VALTO]: relay(['nnnnnnnnnn--nincs', 3]) })))
      .toThrow('A relay names the problem nnnnnnnnnn--nincs, which neither the bundle nor a bank holds');
    expect(() => update(bundle({}), ['nnnnnnnnnn--nincs'])).toThrow('The bundle holds no competition nnnnnnnnnn--nincs');
    expect(() => update(bundle({}), [VALTO])).toThrow(`proba holds ${VALTO} already`);
  });

  it('refuses a bank that computes a value, rather than losing it', () => {
    const computed = SOURCE.replace("'Mennyi 1?'", "'Mennyi ' + 1");
    expect(() => updateBank(new Map([['proba', computed]]), 'proba', bundle({}))).toThrow('Not a plain value');
  });

  // It throws unless the source it wrote says the whole bank, edits included.
  it('can edit every problem of every bank there is', () => {
    const sources = new Map(readdirSync(BANKS).map(file => [file.slice(0, -3), readFileSync(join(BANKS, file), 'utf8')]));
    const { problems } = JSON.parse(readFileSync(join(__dirname, '..', 'fixtures', 'sample-bundle.json'), 'utf8')) as Bundle;
    const [replacement] = Object.values(problems);
    for (const [name, source] of sources) {
      const ids = [...source.slice(source.indexOf('export const problems')).matchAll(/^ {2}['"]([0-9a-z]{10}--[^'"]+)['"]: \{/gm)].map(([, id]) => id);
      expect(ids).not.toEqual([]);
      const { changed } = updateBank(new Map([[name, source], ...[...sources].filter(([other]) => other !== name)]), name,
        bundle({}, Object.fromEntries(ids.map(id => [id, replacement]))));
      expect(changed).toEqual(ids);
    }
  }, 60_000);
});

describe('writeUpdate', () => {
  let directory: string;
  let bundlePath: string;
  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'bank-update-'));
    bundlePath = join(directory, 'bundle.json');
    writeFileSync(join(directory, 'proba.ts'), SOURCE);
  });
  afterEach(() => { rmSync(directory, { recursive: true, force: true }); });

  it('writes the bank, and says what it changed', () => {
    writeFileSync(bundlePath, JSON.stringify(bundle({}, { 'pppppppppp--egy': text('Mennyi 3?', 3) })));
    expect(writeUpdate(bundlePath, 'proba', [], directory)).toContain('Changed:\n  pppppppppp--egy');
    expect(readFileSync(join(directory, 'proba.ts'), 'utf8')).toContain("problemText: 'Mennyi 3?'");
    expect(writeUpdate(bundlePath, 'proba', [], directory)).toBe('proba says all of this already.');
  });

  it('refuses a bank that does not exist', () => {
    writeFileSync(bundlePath, JSON.stringify(bundle({})));
    expect(() => writeUpdate(bundlePath, 'nincs', [], directory)).toThrow('There is no bank nincs');
  });
});
