// cspell:ignore aáeéiíoóöőuúüű
/** The Hungarian definite article before `word`: az before a vowel, a before
 *  a consonant. A digit is read out as a number, whose first sound the digits
 *  alone do not settle (1 egy, 10 tíz, 1000 ezer), so it gets both, a(z). */
export function hungarianArticle(word: string): string {
  const first = word.trim().charAt(0).toLowerCase();
  if (/\d/u.test(first)) return 'a(z)';
  return 'aáeéiíoóöőuúüű'.includes(first) && first !== '' ? 'az' : 'a';
}
