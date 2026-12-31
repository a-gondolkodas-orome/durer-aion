import { brokenImages, imagesOf } from './bank-images';
import type { Bank } from './registry';

const image = (name: string) => `https://images.example/${name}.svg`;
const problem = (hu?: string, en?: string) => ({
  answer: 1,
  content: {
    hu: { problemText: '1?', ...(hu !== undefined && { imageUrl: image(hu) }) },
    ...(en !== undefined && { en: { problemText: '1?', imageUrl: image(en) } }),
  },
});
const competition = (...ids: string[]): Bank['competitions'][string] => ({
  languages: ['hu'],
  relay: { durationMinutes: 60, problems: ids.map(problemId => ({ problemId, points: 3 })) },
  metadata: { kind: 'other', label: { hu: 'Próba' } },
});

it('lists each image of a competition once, in play order, every language and shared problem included', () => {
  const bank: Bank = {
    competitions: { c: competition('two', 'one', 'plain', 'code'), d: competition('one'), e: competition('plain') },
    problems: { one: problem('a', 'a'), two: problem('b', 'b-en'), plain: problem(), spare: problem('spare') },
  };
  expect([...imagesOf(bank, { code: problem('code'), other: problem('other') })]).toEqual([
    ['c', [image('b'), image('b-en'), image('a'), image('code')]],
    ['d', [image('a')]],
    ['spare', [image('spare')]],
  ]);
});

it('says which images do not open, and why', async () => {
  const fetcher = vi.fn((url: string | URL | Request) => {
    if (url === image('gone')) return Promise.resolve(new Response(null, { status: 403 }));
    if (url === image('lost')) return Promise.reject(new Error('no network'));
    return Promise.resolve(new Response(null));
  });
  expect(await brokenImages([image('a'), image('gone'), image('a'), image('lost')], fetcher))
    .toEqual(new Map([[image('gone'), '403'], [image('lost'), 'no network']]));
  expect(fetcher).toHaveBeenCalledTimes(3);
});
