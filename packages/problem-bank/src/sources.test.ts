import type { CompetitionConfig, Problem } from 'schemas';
import {
  combinedCompetitionSource,
  combinedProblemSource,
  fromBanks,
  inCodeCompetitionSource,
  inCodeProblemSource,
} from './sources';

const problem = (id: string, answer: number): Problem => ({
  id, answer, content: { hu: { problemText: `${answer}?` } },
});
const first = problem('aaaaaaaaaa--first', 1);
const second = problem('bbbbbbbbbb--second', 2);
const source = inCodeProblemSource(new Map([[first.id, first], [second.id, second]]));

const relay = { durationMinutes: 60, problems: [{ problemId: second.id, points: 4 }, { problemId: first.id, points: 3 }] };

const competition: CompetitionConfig = {
  id: 'cccccccccc--online-c',
  languages: ['hu'],
  relay,
  metadata: { kind: 'other', label: { hu: 'Próba' } },
};

describe('fromBanks', () => {
  it('keys every entry by its id and gives the id back', () => {
    expect(fromBanks([{ [first.id]: { answer: 1, content: first.content } }, { [second.id]: { answer: 2, content: second.content } }]))
      .toEqual(new Map([[first.id, first], [second.id, second]]));
  });

  it('refuses an id two banks share', () => {
    const bank = { [first.id]: { answer: 1, content: first.content } };
    expect(() => fromBanks([bank, bank])).toThrow(first.id);
  });
});

describe('inCodeProblemSource', () => {
  it('returns the problems it has and leaves out the ids it does not', async () => {
    const found = await source.getProblems([first.id, 'zzzzzzzzzz--missing']);
    expect([...found.entries()]).toEqual([[first.id, first]]);
  });
});

describe('inCodeCompetitionSource', () => {
  it('finds a competition by its id and lists them all', async () => {
    const competitions = inCodeCompetitionSource(new Map([[competition.id, competition]]));
    expect(await competitions.getCompetition(competition.id)).toBe(competition);
    expect(await competitions.getCompetition('zzzzzzzzzz--missing')).toBeUndefined();
    expect(await competitions.listCompetitions()).toEqual([competition]);
  });
});

describe('combinedProblemSource', () => {
  const firstOnly = inCodeProblemSource(new Map([[first.id, first]]));
  const secondOnly = inCodeProblemSource(new Map([[second.id, second]]));

  it('serves the problems of every source', async () => {
    const found = await combinedProblemSource([firstOnly, secondOnly]).getProblems([first.id, second.id, 'zzzzzzzzzz--missing']);
    expect(found).toEqual(new Map([[first.id, first], [second.id, second]]));
  });

  it('serves the first source\'s copy of a problem two sources hold', async () => {
    const fixed: Problem = { ...first, answer: first.answer + 1 };
    const found = await combinedProblemSource([inCodeProblemSource(new Map([[first.id, fixed]])), source])
      .getProblems([first.id, second.id]);
    expect(found).toEqual(new Map([[first.id, fixed], [second.id, second]]));
  });
});

describe('combinedCompetitionSource', () => {
  const other: CompetitionConfig = { ...competition, id: 'dddddddddd--other' };
  const code = inCodeCompetitionSource(new Map([[competition.id, competition]]));
  const database = inCodeCompetitionSource(new Map([[other.id, other]]));

  it('finds a competition in any source and lists them all', async () => {
    const combined = combinedCompetitionSource([code, database]);
    expect(await combined.getCompetition(competition.id)).toBe(competition);
    expect(await combined.getCompetition(other.id)).toBe(other);
    expect(await combined.getCompetition('zzzzzzzzzz--missing')).toBeUndefined();
    expect(await combined.listCompetitions()).toEqual([competition, other]);
  });

  it('serves and lists the first source\'s copy of a competition two sources hold', async () => {
    const fixed: CompetitionConfig = { ...competition, languages: ['en'] };
    const overriding = inCodeCompetitionSource(new Map([[other.id, other], [competition.id, fixed]]));
    const combined = combinedCompetitionSource([overriding, code]);
    expect(await combined.getCompetition(competition.id)).toBe(fixed);
    expect(await combined.listCompetitions()).toEqual([other, fixed]);
  });
});
