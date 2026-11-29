import type { CompetitionConfig, Language } from 'schemas';
import { competitionFromForm, currentEdition, newSettingsForm, settingsForm, slugify, suggestedSlug } from './competition-form';

const ID = 'aqvco71pta--csomag-teljes';
const full: CompetitionConfig = {
  id: ID,
  languages: ['hu', 'en'],
  startWindow: { opensAt: '2027-11-02T14:00+01:00', closesAt: '2027-11-02T18:00+01:00' },
  relay: { durationMinutes: 60, problems: [{ problemId: 'roow9oo75t--csomag-paros', points: 3 }] },
  strategy: { durationMinutes: 30, gameId: 'minta-ketkupac' },
  advancingPoints: 25,
  finishMessage: { hu: 'Köszönjük!' },
  metadata: { kind: 'competition', edition: 21, round: 'online', category: 'C', label: { hu: 'pótforduló' } },
};

const roundTrip = (competition: CompetitionConfig) => competitionFromForm(settingsForm(competition), competition);

test.each([
  ['a full competition', full],
  ['a practice set with a relay alone and nothing optional', {
    id: ID, languages: ['en'], relay: full.relay, metadata: { kind: 'other', label: { en: 'Practice' } },
  } satisfies CompetitionConfig],
  ['a window with no close', { ...full, startWindow: { opensAt: '2027-11-02T14:00+01:00' } }],
])('the form gives back %s unchanged', (_, competition) => {
  expect(roundTrip(competition)).toEqual({ competition });
});

test('keeps the relay\'s problems and the id, which the form does not edit', () => {
  const form = { ...settingsForm(full), relayMinutes: '45' };
  expect(competitionFromForm(form, full)).toEqual({
    competition: { ...full, relay: { durationMinutes: 45, problems: full.relay?.problems } },
  });
});

test('leaves out what is turned off or left empty, and lists the languages in the platform\'s order', () => {
  const form = {
    ...settingsForm(full),
    languages: ['en', 'hu'] satisfies Language[],
    hasStrategy: false, opensAt: '', closesAt: ' ', advancingPoints: '', finishMessage: { hu: ' ', en: '' },
    label: { hu: '', en: '' },
  };
  const { id, languages, relay } = full;
  expect(competitionFromForm(form, full)).toEqual({
    competition: { id, languages, relay, metadata: { kind: 'competition', edition: 21, round: 'online', category: 'C' } },
  });
});

test('a relay turned on where there was none starts with no problems, for the validator to refuse', () => {
  const noRelay = { ...full, relay: undefined };
  const form = { ...settingsForm(noRelay), hasRelay: true, relayMinutes: '60' };
  expect(competitionFromForm(form, noRelay)).toMatchObject({ competition: { relay: { durationMinutes: 60, problems: [] } } });
});

test('names each number field that holds no whole number, and checks only the ones in use', () => {
  const form = { ...settingsForm(full), edition: 'huszonegy', relayMinutes: '1.5', strategyMinutes: '', advancingPoints: 'x' };
  expect(competitionFromForm(form, full)).toEqual({ fieldErrors: {
    edition: 'Egész számot írj ide.', relayMinutes: 'Egész számot írj ide.',
    strategyMinutes: 'Egész számot írj ide.', advancingPoints: 'Egész számot írj ide.',
  } });
  expect(competitionFromForm({ ...form, kind: 'other', hasRelay: false, hasStrategy: false, advancingPoints: '' }, full))
    .not.toHaveProperty('fieldErrors');
});

test('sends a practice set an empty label where it has none, for the validator to name', () => {
  const form = { ...settingsForm(full), kind: 'other' as const, label: { hu: '', en: '' } };
  expect(competitionFromForm(form, full)).toMatchObject({ competition: { metadata: { kind: 'other', label: {} } } });
});

describe('a new competition', () => {
  const form = newSettingsForm();

  test('suggests the slug the bank files name a round by, until there is nothing to go by', () => {
    expect(suggestedSlug(form)).toBe('online');
    expect(suggestedSlug({ ...form, edition: '4', round: 'final', category: 'B' })).toBe('04-final-b');
    expect(suggestedSlug({ ...form, edition: '21', category: 'E+' })).toBe('21-online-e');
    expect(suggestedSlug({ ...form, kind: 'other', label: { hu: '', en: '' } })).toBe('');
    expect(suggestedSlug({ ...form, kind: 'other', label: { hu: '', en: 'Warm-up set' } })).toBe('warm-up-set');
  });

  test('turns text into a slug, accents and all', () => {
    expect(slugify('Gyakorló feladatsor, ősz!')).toBe('gyakorlo-feladatsor-osz');
    expect(slugify('  --  ')).toBe('');
  });

  test('reads an untouched draft as a competition with both matches but no edition, which the form refuses', () => {
    expect(competitionFromForm(form, { id: ID, languages: [], metadata: full.metadata }))
      .toEqual({ fieldErrors: { edition: 'Egész számot írj ide.' } });
    expect(competitionFromForm({ ...form, edition: '22', category: 'C' }, { id: ID, languages: [], metadata: full.metadata }, []))
      .toEqual({ competition: {
        id: ID, languages: ['hu'], relay: { durationMinutes: 60, problems: [] }, strategy: { durationMinutes: 30, gameId: '' },
        metadata: { kind: 'competition', edition: 22, round: 'online', category: 'C' },
      } });
  });
});

test('names the edition of the school year a date falls in, from September', () => {
  expect(currentEdition(new Date(2026, 10, 29))).toBe(20);
  expect(currentEdition(new Date(2027, 4, 1))).toBe(20);
  expect(currentEdition(new Date(2027, 8, 1))).toBe(21);
});
