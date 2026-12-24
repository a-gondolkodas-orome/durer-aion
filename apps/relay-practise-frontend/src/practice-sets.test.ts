import { strategyGames } from 'game/strategy';
import { validateRegistry } from 'problem-bank';
import { inLanguage, LANGUAGES } from 'schemas';
import { setsIn } from './menu';
import { loadProblemSet, practiceSets, registry, servedSets } from './practice-sets';
import { setSlug } from './set-link';

it('serves a valid registry', () => {
  expect(validateRegistry(registry, strategyGames)).toEqual([]);
});

it('serves each set once, listed or not', () => {
  expect(new Set(servedSets.map(({ id }) => id)).size).toBe(servedSets.length);
});

// Two listed past rounds with the same edition, round and category could not
// be told apart in the selector.
it('lists each past round once', () => {
  const keys = practiceSets.flatMap(({ metadata }) => metadata.kind === 'competition'
    ? [`${metadata.edition} ${metadata.round} ${metadata.category}`]
    : []);
  expect(new Set(keys).size).toBe(keys.length);
});

// A link names a set by its slug (set-link.ts), which must name one set only.
it("tells each set apart by its slug", () => {
  expect(new Set(servedSets.map(({ id }) => setSlug(id))).size).toBe(servedSets.length);
});

// The chooser lists a language's sets only, so a language with none would
// offer nothing.
it.each(LANGUAGES)('offers a set in %s', language => {
  expect(setsIn(practiceSets, language)).not.toEqual([]);
});

// The match is built once, in whatever language the page had then; a set held
// in two languages showed the first one's text after a switch mid-match.
it('serves a set held in two languages in both', () => {
  const [set] = practiceSets.filter(({ languages }) => languages.includes('hu') && languages.includes('en'));
  const [first] = loadProblemSet(set.id);
  const hu = inLanguage(first.problemText, 'hu');
  expect(hu).toBeTruthy();
  expect(inLanguage(first.problemText, 'en')).toBeTruthy();
  expect(inLanguage(first.problemText, 'en')).not.toBe(hu);
});
