import type { Problem } from 'schemas';
import type { AdminProblemSearchResultDto, OwnProblemDto } from '../dto/TeamStateDto';
import { ownPicks } from './own-picks';

const problem = (id: string): Problem => ({ id, answer: 1, content: { hu: { problemText: id } } });
const result = (id: string, owner: 'own' | 'organisers'): AdminProblemSearchResultDto =>
  ({ problem: problem(id), storedIn: owner === 'own' ? 'database' : 'code', uses: [], owner });
const copyOf = (id: string) => `c0c0c0c0c0--${id.split('--')[1]}`;
const copying = (id: string): Promise<OwnProblemDto> =>
  Promise.resolve({ problem: problem(copyOf(id)), created: true, errors: [] });

test('keeps the teacher\'s own picks, and puts their copy in place of an organisers\' one, in order', async () => {
  const ownProblem = vi.fn(copying);
  const { picked, errors } = await ownPicks(
    [result('aaaaaaaaaa--sajat', 'own'), result('bbbbbbbbbb--szervezoi', 'organisers')], new Set(), ownProblem);
  expect(ownProblem.mock.calls).toEqual([['bbbbbbbbbb--szervezoi']]);
  expect(picked).toEqual([
    result('aaaaaaaaaa--sajat', 'own'),
    { problem: problem('c0c0c0c0c0--szervezoi'), storedIn: 'database', uses: [], owner: 'own' },
  ]);
  expect(errors).toEqual([]);
});

test('leaves out a refused pick, saying why, and keeps the rest', async () => {
  const { picked, errors } = await ownPicks(
    [result('bbbbbbbbbb--foglalt', 'organisers'), result('aaaaaaaaaa--sajat', 'own')], new Set(),
    () => Promise.resolve({ created: false, errors: ['feladat x: ez az azonosító már foglalt'] }));
  expect(picked.map(({ problem: { id } }) => id)).toEqual(['aaaaaaaaaa--sajat']);
  expect(errors).toEqual(['feladat x: ez az azonosító már foglalt']);
});

test('adds a copy once, and not at all when the relay has it already', async () => {
  const { picked } = await ownPicks(
    [result('bbbbbbbbbb--egy', 'organisers'), result('dddddddddd--egy', 'organisers'), result('eeeeeeeeee--ketto', 'organisers')],
    new Set([copyOf('eeeeeeeeee--ketto')]), copying);
  expect(picked.map(({ problem: { id } }) => id)).toEqual(['c0c0c0c0c0--egy']);
});

test('throws a failed request', async () => {
  const ownProblem = vi.fn(copying).mockRejectedValueOnce(new Error('offline'));
  await expect(ownPicks([result('bbbbbbbbbb--egy', 'organisers')], new Set(), ownProblem)).rejects.toThrow('offline');
});
