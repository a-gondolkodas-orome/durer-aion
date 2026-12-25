import type { Stack } from './aws.ts';

// What each function answers a request it has to refuse, once it runs, is
// configured, and, for the login, can read teams.json.
const EXPECTED = {
  login: { url: 'loginUrl', body: { code: '' }, errors: ['WRONG_CODE', 'ROUND_CLOSED'] },
  upload: { url: 'uploadUrl', body: { token: '', name: 'probe', content: '' }, errors: ['BAD_TOKEN'] },
} as const;

/** Asks both function URLs something they refuse, from outside, as the page
 * will: what is wrong with either, or nothing. */
export async function probe(stack: Pick<Stack, 'loginUrl' | 'uploadUrl'>, fetchUrl: typeof fetch = fetch): Promise<string[]> {
  const problems: string[] = [];
  for (const [name, { url, body, errors }] of Object.entries(EXPECTED)) {
    let answer: string;
    try {
      const response = await fetchUrl(stack[url], {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
        signal: AbortSignal.timeout(20_000),
      });
      const text = await response.text();
      if (errors.some(error => text === JSON.stringify({ error }))) continue;
      answer = `${response.status} ${text.slice(0, 200)}`;
    } catch (error) {
      answer = error instanceof Error ? error.message : String(error);
    }
    problems.push(`${name}: váratlan válasz: ${answer}`);
  }
  return problems;
}
