import { problemChanges, type ReviewedBundle, withWindows } from './bundle-review';

const metadata = { kind: 'other', label: { hu: 'Csomag' } } as const;
const bundle: ReviewedBundle = {
  format: 'durer-competitions', version: 1,
  competitions: {
    windowed: { languages: ['hu'], metadata, startWindow: { opensAt: '2026-11-20T15:00+01:00' } },
    open: { languages: ['hu'], metadata },
  },
  problems: {},
};

describe('withWindows', () => {
  it('sets, replaces and takes away windows as typed, trimmed, and leaves the rest of the file as it is', () => {
    expect(withWindows(bundle, {
      windowed: { opensAt: '', closesAt: ' ' },
      open: { opensAt: ' 2026-11-21T10:00+01:00 ', closesAt: '2026-11-21T12:00+01:00' },
    })).toEqual({
      ...bundle,
      competitions: {
        windowed: { languages: ['hu'], metadata },
        open: { languages: ['hu'], metadata,
          startWindow: { opensAt: '2026-11-21T10:00+01:00', closesAt: '2026-11-21T12:00+01:00' } },
      },
    });
  });

  it('passes on a window with only an end, for the dry run to refuse', () => {
    expect(withWindows(bundle, { open: { opensAt: '', closesAt: '2026-11-21T12:00+01:00' } }).competitions.open.startWindow)
      .toEqual({ opensAt: '', closesAt: '2026-11-21T12:00+01:00' });
  });
});

describe('problemChanges', () => {
  it('names the answer, then each language\'s text and image that differ', () => {
    expect(problemChanges(
      { answer: 1, content: { hu: { problemText: 'Régi' }, en: { problemText: 'Same', imageUrl: 'https://x/a.png' } } },
      { answer: 2, content: { hu: { problemText: 'Új' }, en: { problemText: 'Same' } } },
    )).toEqual([
      { field: 'answer', before: 1, after: 2 },
      { field: 'text', language: 'hu', before: 'Régi', after: 'Új' },
      { field: 'image', language: 'en', before: 'https://x/a.png', after: undefined },
    ]);
  });

  it('names a language added', () => {
    expect(problemChanges({ answer: 1, content: { hu: { problemText: 'A' } } },
      { answer: 1, content: { hu: { problemText: 'A' }, en: { problemText: 'B' } } }))
      .toEqual([{ field: 'text', language: 'en', before: undefined, after: 'B' }]);
  });
});
