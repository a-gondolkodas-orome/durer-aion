import {
  CompetitionConfig, competitionName, editionSchoolYear, namesCompetition, inLanguage, isEntityId, localizeLabel, localizeProblem, Problem, RelayConfig, StrategyConfig,
} from './competition';
import { CompetitionReferences, problemImageWarnings, validateCompetition, validateProblem } from './competition-validation';

const bilingual: Problem = {
  id: 'k3x9q2m7ab--hatszog-terulet',
  answer: 12,
  content: {
    hu: { problemText: 'Mennyi?', imageUrl: 'https://example.com/a.png', help1: 'Tipp' },
    en: { problemText: 'How much?' },
  },
};

const hungarianOnly: Problem = {
  id: 'p0q1r2s3t4--bolhapiac',
  answer: 133,
  content: { hu: { problemText: 'Hány tányér?' } },
};

const relay: RelayConfig = {
  durationMinutes: 60,
  problems: [
    { problemId: hungarianOnly.id, points: 3 },
    { problemId: bilingual.id, points: 4 },
  ],
};

const strategy: StrategyConfig = { durationMinutes: 30, gameId: '19o-c' };

// Neither match yet: each test adds the ones it is about.
const base: CompetitionConfig = {
  id: 'a1b2c3d4e5--online-c',
  languages: ['hu'],
  metadata: { kind: 'competition', edition: 19, round: 'online', category: 'C' },
};

const competition: CompetitionConfig = {
  ...base,
  startWindow: { opensAt: '2026-10-20T15:00:00+02:00', closesAt: '2026-10-20T21:30:00+02:00' },
  relay,
  strategy,
};

const references: CompetitionReferences = {
  problems: new Map([bilingual, hungarianOnly].map(problem => [problem.id, problem])),
  strategyGames: new Map([['19o-c', { languages: ['hu'] }]]),
};

describe('isEntityId', () => {
  it('takes ten random characters, two dashes and a kebab-case slug', () => {
    expect(isEntityId('k3x9q2m7ab--hatszog-terulet')).toBe(true);
    expect(isEntityId('k3x9q2m7ab--e')).toBe(true);
  });

  it.each([
    ['a random part of the wrong length', 'k3x9q2m7a--slug'],
    ['an uppercase letter', 'K3x9q2m7ab--slug'],
    ['no slug', 'k3x9q2m7ab--'],
    ['a single dash', 'k3x9q2m7ab-slug'],
    ['a doubled dash in the slug', 'k3x9q2m7ab--a--b'],
    ['an accented slug', 'k3x9q2m7ab--hatszög'],
    ['an underscore', 'k3x9q2m7ab--a_b'],
  ])('refuses %s', (_, id) => {
    expect(isEntityId(id)).toBe(false);
  });
});

describe('validateProblem', () => {
  it('accepts a problem in one language or in both', () => {
    expect(validateProblem(bilingual)).toEqual([]);
    expect(validateProblem(hungarianOnly)).toEqual([]);
  });

  it('refuses a malformed id', () => {
    expect(validateProblem({ ...hungarianOnly, id: '2026-c-1' })).toHaveLength(1);
  });

  it('refuses a problem with no content, or an empty text', () => {
    expect(validateProblem({ ...hungarianOnly, content: {} })).toEqual([
      `feladat ${hungarianOnly.id}: egyik nyelven sincs szövege`,
    ]);
    expect(validateProblem({ ...hungarianOnly, content: { hu: { problemText: ' ' } } })).toEqual([
      `feladat ${hungarianOnly.id}: a szövege üres (hu)`,
    ]);
  });

  it('refuses an answer that is not an integer', () => {
    expect(validateProblem({ ...hungarianOnly, answer: 1.5 })).toEqual([
      `feladat ${hungarianOnly.id}: a válasz (1.5) nem egész szám`,
    ]);
  });

  const withImage = (imageUrl: string): Problem =>
    ({ ...hungarianOnly, content: { hu: { problemText: 'Mennyi?', imageUrl } } });

  it('refuses an image that is not at an absolute https: URL', () => {
    for (const imageUrl of ['http://durerinfo.hu/a.png', '/kepek/a.png', 'https://a b/c.png']) {
      expect(validateProblem(withImage(imageUrl))).toEqual([
        `feladat ${hungarianOnly.id}: a kép címe nem teljes https:// kezdetű cím (hu): „${imageUrl}”`,
      ]);
    }
    expect(validateProblem(withImage('https://durerinfo.hu/wp-content/a.png?v=2'))).toEqual([]);
  });
});

describe('problemImageWarnings', () => {
  const withImage = (imageUrl: string): Problem =>
    ({ ...hungarianOnly, content: { hu: { problemText: 'Mennyi?', imageUrl }, en: { problemText: 'How much?' } } });

  it('passes an image on a host the banks use, in any case', () => {
    expect(problemImageWarnings(withImage('https://durerinfo.hu/a.png'))).toEqual([]);
    expect(problemImageWarnings(withImage('https://D8mrh3m0zig2l.CloudFront.net/a.png'))).toEqual([]);
    expect(problemImageWarnings(hungarianOnly)).toEqual([]);
  });

  it('warns of an image a developer uploaded, which the bucket deletes', () => {
    expect(problemImageWarnings(withImage('https://d8mrh3m0zig2l.cloudfront.net/dev/ab.png'))).toEqual([
      `feladat ${hungarianOnly.id}: a kép fejlesztői feltöltés, 30 nap múlva törlődik (hu): https://d8mrh3m0zig2l.cloudfront.net/dev/ab.png`,
    ]);
    expect(problemImageWarnings(withImage('https://d8mrh3m0zig2l.cloudfront.net/problems/ab.png'))).toEqual([]);
    expect(problemImageWarnings(withImage('https://d8mrh3m0zig2l.cloudfront.net/rounds/20o/dev/ab.png'))).toEqual([]);
  });

  it('warns of an image on any other host', () => {
    expect(problemImageWarnings(withImage('https://i.imgur.com/a.png'))).toEqual([
      `feladat ${hungarianOnly.id}: a kép nem a szokásos tárhelyen van (hu): i.imgur.com`,
    ]);
  });
});

describe('localizeProblem', () => {
  it('takes each field from the team\'s language where the problem has it', () => {
    expect(localizeProblem(bilingual, 'en').problemText).toBe('How much?');
    expect(localizeProblem(bilingual, 'hu')).toEqual({
      problemText: 'Mennyi?', imageUrl: 'https://example.com/a.png', help1: 'Tipp', help2: undefined,
    });
  });

  it('falls back to another language field by field, so a shared image is given once', () => {
    expect(localizeProblem(bilingual, 'en')).toEqual({
      problemText: 'How much?', imageUrl: 'https://example.com/a.png', help1: 'Tipp', help2: undefined,
    });
  });

  it('shows a problem with no content in the team\'s language in another one', () => {
    expect(localizeProblem(hungarianOnly, 'en').problemText).toBe('Hány tányér?');
  });
});

describe('validateCompetition', () => {
  it('accepts a competition whose references all resolve', () => {
    expect(validateCompetition(competition, references)).toEqual([]);
  });

  it('accepts a relay-only or a strategy-only competition, with no window', () => {
    expect(validateCompetition({ ...base, relay }, references)).toEqual([]);
    expect(validateCompetition({ ...base, strategy }, references)).toEqual([]);
  });

  it('accepts a window with no end', () => {
    const openEnded = { ...competition, startWindow: { opensAt: '2026-10-20T13:00:00Z' } };
    expect(validateCompetition(openEnded, references)).toEqual([]);
  });

  it('refuses a competition with neither match', () => {
    expect(validateCompetition(base, references)).toEqual([
      `verseny ${competition.id}: sem váltója, sem stratégiás játéka nincs`,
    ]);
  });

  it('refuses a malformed id', () => {
    expect(validateCompetition({ ...competition, id: 'online-c' }, references)).toHaveLength(1);
  });

  it('refuses no language, or one named twice', () => {
    // Its relay problems and strategy game are then in none of its languages too.
    expect(validateCompetition({ ...competition, languages: [] }, references)).toContain(
      `verseny ${competition.id}: nincs megadva nyelve`,
    );
    expect(validateCompetition({ ...competition, languages: ['hu', 'hu'] }, references)).toEqual([
      `verseny ${competition.id}: egy nyelvet kétszer is felsorol`,
    ]);
  });

  it('refuses a window time without an offset, which would be read in local time', () => {
    const local = { ...competition, startWindow: { opensAt: '2026-10-20T15:00:00' } };
    expect(validateCompetition(local, references)).toEqual([
      `verseny ${competition.id}: az opensAt („2026-10-20T15:00:00”) nem időzónával megadott ISO 8601 időpont`,
    ]);
  });

  it('refuses a window that closes before it opens', () => {
    const backwards = { ...competition, startWindow: { opensAt: '2026-10-20T15:00:00Z', closesAt: '2026-10-20T14:00:00Z' } };
    expect(validateCompetition(backwards, references)).toEqual([
      `verseny ${competition.id}: a closesAt nem az opensAt utáni`,
    ]);
  });

  it('refuses a duration that is not a positive whole number of minutes', () => {
    const zero = { ...relay, durationMinutes: 0 };
    const fractional = { ...strategy, durationMinutes: 7.5 };
    expect(validateCompetition({ ...base, relay: zero, strategy: fractional }, references)).toHaveLength(2);
  });

  it('refuses advancing points that are not a positive integer', () => {
    expect(validateCompetition({ ...base, relay, advancingPoints: 25 }, references)).toEqual([]);
    expect(validateCompetition({ ...base, relay, advancingPoints: 0 }, references)).toEqual([
      'verseny a1b2c3d4e5--online-c: a továbbjutási ponthatár (0) nem pozitív egész szám',
    ]);
  });

  it('refuses a finish message that is empty, or in none of the competition\'s languages', () => {
    expect(validateCompetition({ ...base, relay, finishMessage: { hu: 'Köszönjük!' } }, references)).toEqual([]);
    expect(validateCompetition({ ...base, relay, finishMessage: { hu: ' ' } }, references)).toEqual([
      `verseny ${competition.id}: a záróüzenet üres (hu)`,
    ]);
    expect(validateCompetition({ ...base, relay, finishMessage: { en: 'Thank you!' } }, references)).toEqual([
      `verseny ${competition.id}: a záróüzenet a verseny egyik nyelvén sincs megadva`,
    ]);
  });

  it('refuses an empty relay', () => {
    expect(validateCompetition({ ...base, relay: { ...relay, problems: [] } }, references)).toEqual([
      `verseny ${competition.id}: a váltóban nincs feladat`,
    ]);
  });

  it('refuses a relay problem that is unknown, repeated or not worth a positive integer', () => {
    const faulty = {
      ...relay,
      problems: [
        { problemId: hungarianOnly.id, points: 3 },
        { problemId: hungarianOnly.id, points: 0 },
        { problemId: 'zzzzzzzzzz--missing', points: 3 },
      ],
    };
    expect(validateCompetition({ ...base, relay: faulty }, references)).toEqual([
      `verseny ${competition.id}: a váltó 2. feladata (${hungarianOnly.id}) korábban már szerepel a váltóban`,
      `verseny ${competition.id}: a váltó 2. feladata (${hungarianOnly.id}): a pontértéke (0) nem pozitív egész szám`,
      `verseny ${competition.id}: a váltó 3. feladata (zzzzzzzzzz--missing) nem létezik`,
    ]);
  });

  it('accepts a relay problem missing one of the competition\'s languages, which is shown in another', () => {
    expect(validateCompetition({ ...base, languages: ['hu', 'en'], relay }, references)).toEqual([]);
  });

  it('refuses a relay problem in none of the competition\'s languages', () => {
    expect(validateCompetition({ ...base, languages: ['en'], relay }, references)).toEqual([
      `verseny ${competition.id}: a váltó 1. feladata (${hungarianOnly.id}) a verseny egyik nyelvén sincs meg`,
    ]);
  });

  it('refuses a strategy game that is not registered, or in none of the competition\'s languages', () => {
    const unknown = { ...base, strategy: { ...strategy, gameId: 'stones-e' } };
    expect(validateCompetition(unknown, references)).toEqual([
      `verseny ${competition.id}: nincs ilyen stratégiás játék: stones-e`,
    ]);
    expect(validateCompetition({ ...base, languages: ['en'], strategy }, references)).toEqual([
      `verseny ${competition.id}: a stratégiás játék (19o-c) a verseny egyik nyelvén sincs meg`,
    ]);
    expect(validateCompetition({ ...base, languages: ['hu', 'en'], strategy }, references)).toEqual([]);
  });

  it('accepts an `other` competition, listed by its label alone', () => {
    const algebra: CompetitionConfig = { ...base, relay, metadata: { kind: 'other', label: { hu: 'Algebra 9. osztály' } } };
    expect(validateCompetition(algebra, references)).toEqual([]);
  });

  it('refuses an edition that is not a positive integer, or an empty category', () => {
    const metadata = { kind: 'competition', edition: 0, round: 'final', category: ' ' } as const;
    expect(validateCompetition({ ...base, relay, metadata }, references)).toEqual([
      `verseny ${competition.id}: a kiadás (0) nem pozitív egész szám`,
      `verseny ${competition.id}: a kategória üres`,
    ]);
  });

  it('refuses a label in no language, or an empty one', () => {
    expect(validateCompetition({ ...base, relay, metadata: { kind: 'other', label: {} } }, references)).toEqual([
      `verseny ${competition.id}: a címke egyik nyelven sincs megadva`,
    ]);
    const metadata = { kind: 'competition', edition: 19, round: 'online', category: 'E+', label: { en: '' } } as const;
    expect(validateCompetition({ ...base, relay, metadata }, references)).toEqual([
      `verseny ${competition.id}: a címke üres (en)`,
    ]);
  });
});

describe('localizeLabel', () => {
  it('falls back to another language where the reader\'s is missing', () => {
    expect(localizeLabel({ hu: 'Nemzetközi', en: 'International' }, 'en')).toBe('International');
    expect(localizeLabel({ hu: 'Nemzetközi' }, 'en')).toBe('Nemzetközi');
  });
});

describe('inLanguage', () => {
  it('takes a plain value as the same in every language', () => {
    expect(inLanguage('csak magyarul', 'en')).toBe('csak magyarul');
    expect(inLanguage('', 'en')).toBe('');
  });

  it('picks from a per-language value, falling back to another language', () => {
    expect(inLanguage({ hu: 'magyar', en: 'English' }, 'en')).toBe('English');
    expect(inLanguage({ hu: 'magyar' }, 'en')).toBe('magyar');
    expect(inLanguage({}, 'en')).toBeUndefined();
  });

  // A board's rules text is a React element, which is an object too.
  it('takes an object keyed by anything but languages as a plain value', () => {
    const element = { $$typeof: Symbol.for('react.transitional.element'), type: 'p', props: {} };
    expect(inLanguage(element, 'en')).toBe(element);
    expect(inLanguage(['a', 'b'], 'en')).toStrictEqual(['a', 'b']);
  });
});

describe('editionSchoolYear', () => {
  it('names the school year as the strategy practice catalogue does', () => {
    expect(editionSchoolYear(1)).toBe('07/08');
    expect(editionSchoolYear(19)).toBe('25/26');
    expect(editionSchoolYear(20)).toBe('26/27');
  });
});

describe('competition names', () => {
  const online = { kind: 'competition', edition: 20, round: 'online', category: 'C' } as const;

  it('writes edition, round and category', () => {
    expect(competitionName(online)).toBe('20 online C');
    expect(competitionName({ kind: 'other', label: { hu: 'Algebra' } })).toBeUndefined();
  });

  it.each(['20 online C', '20. internetes c', '  20  ONLINE   C '])('reads %j', text => {
    expect(namesCompetition(text, online)).toBe(true);
  });

  it.each(['20 online D', '19 online C', '20 final C', '20 online', 'online C', '20 online C+'])('does not read %j', text => {
    expect(namesCompetition(text, online)).toBe(false);
  });

  it('reads a category with a sign, and a Hungarian final', () => {
    expect(namesCompetition('9. döntő C+', { kind: 'competition', edition: 9, round: 'final', category: 'C+' })).toBe(true);
  });

  it('names nothing but a competition', () => {
    expect(namesCompetition('20 online C', { kind: 'other', label: { hu: '20 online C' } })).toBe(false);
  });
});
