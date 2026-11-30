import { wordDiff } from './word-diff';

test('marks the words that changed, keeping the rest', () => {
  expect(wordDiff('Hány kis kockából áll?', 'Hány kis kockából áll a nagy kocka?')).toEqual([
    { kind: 'same', text: 'Hány kis kockából ' },
    { kind: 'removed', text: 'áll?' },
    { kind: 'added', text: 'áll a nagy kocka?' },
  ]);
  expect(wordDiff('Hány kockából áll?', 'Hány kis kockából áll?')).toEqual([
    { kind: 'same', text: 'Hány ' },
    { kind: 'added', text: 'kis ' },
    { kind: 'same', text: 'kockából áll?' },
  ]);
});

test('finds the common words between two changes', () => {
  expect(wordDiff('a b c d e', 'a x c d y')).toEqual([
    { kind: 'same', text: 'a ' },
    { kind: 'removed', text: 'b' },
    { kind: 'added', text: 'x' },
    { kind: 'same', text: ' c d ' },
    { kind: 'removed', text: 'e' },
    { kind: 'added', text: 'y' },
  ]);
});

test('shows a whitespace change, and a text added or taken away whole', () => {
  expect(wordDiff('a b', 'a\nb')).toEqual([
    { kind: 'same', text: 'a' }, { kind: 'removed', text: ' ' }, { kind: 'added', text: '\n' }, { kind: 'same', text: 'b' },
  ]);
  expect(wordDiff('', 'How many?')).toEqual([{ kind: 'added', text: 'How many?' }]);
  expect(wordDiff('How many?', '')).toEqual([{ kind: 'removed', text: 'How many?' }]);
  expect(wordDiff('same', 'same')).toEqual([{ kind: 'same', text: 'same' }]);
});
