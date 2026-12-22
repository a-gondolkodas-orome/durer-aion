import { hungarianArticle } from './hungarian-article';

test('says az before a vowel, a before a consonant, and a(z) before a number', () => {
  expect(hungarianArticle('Őszi szakkör')).toBe('az');
  expect(hungarianArticle('Szakkör')).toBe('a');
  expect(hungarianArticle('  ünnepi kör')).toBe('az');
  expect(hungarianArticle('9.a')).toBe('a(z)');
});
