import { practiceLink, practiceToken } from './practice-link';

test('reads the token back from the link it makes', () => {
  const { pathname } = new URL(practiceLink('a-Token_1', 'https://tanar.example'));
  expect(practiceToken(pathname)).toBe('a-Token_1');
  expect(practiceToken(`${pathname}/`)).toBe('a-Token_1');
});

test('finds no token in any other address', () => {
  for (const path of ['/', '/gyakorlo', '/gyakorlo/', '/gyakorlok/x', '/tanar/gyakorlo/x']) expect(practiceToken(path), path).toBeUndefined();
});
