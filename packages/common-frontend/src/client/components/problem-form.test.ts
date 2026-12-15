import type { Problem } from 'schemas';
import { problemChanges, problemForm, problemFromForm, relayNeighbours } from './problem-form';

const problem: Problem = {
  id: '10iqp4vy6b--csomag-kockak', answer: 27,
  content: { hu: { problemText: 'Hány?', imageUrl: 'https://durerinfo.hu/kocka.png', help2: 'Rétegenként.' } },
};

test('gives back the problem it was filled from, hints kept unless their language is left out', () => {
  const form = problemForm(problem);
  expect(problemFromForm(form, problem)).toEqual({ problem });
  form.content.hu = { problemText: '', imageUrl: '' };
  form.content.en.problemText = 'How many?';
  expect(problemFromForm(form, problem)).toEqual({ problem: { ...problem, content: { en: { problemText: 'How many?' } } } });
});

test('sends a language with an image but no text, for the validator to name', () => {
  const form = problemForm(problem);
  form.content.en.imageUrl = 'https://durerinfo.hu/cube.png';
  expect(problemFromForm(form, problem)).toEqual({
    problem: { ...problem, content: { ...problem.content, en: { problemText: '', imageUrl: 'https://durerinfo.hu/cube.png' } } },
  });
});

test.each(['0', '-3', '10000'])('refuses %s, which the relay answer form would not take (#947)', (answer) => {
  expect(problemFromForm({ ...problemForm(problem), answer }, problem))
    .toEqual({ answerError: '1 és 9999 közötti egész számot írj ide.' });
});

test.each(['1', '9999'])('takes %s, at the edge of the range', (answer) => {
  expect(problemFromForm({ ...problemForm(problem), answer }, problem)).toHaveProperty('problem.answer', Number(answer));
});

test('refuses an answer that is no whole number', () => {
  expect(problemFromForm({ ...problemForm(problem), answer: '2.5' }, problem)).toEqual({ answerError: 'Egész számot írj ide.' });
});

test('lists the changes field by field, a language added or taken away included', () => {
  const after: Problem = { ...problem, answer: 28, content: { en: { problemText: 'How many?' } } };
  expect(problemChanges(problem, after)).toEqual([
    { name: 'Válasz', before: '27', after: '28', text: false },
    { name: 'Szöveg (LaTeX) (magyar)', before: 'Hány?', after: '', text: true },
    { name: 'Kép címe (magyar)', before: 'https://durerinfo.hu/kocka.png', after: '', text: false },
    { name: 'Második segítség (magyar)', before: 'Rétegenként.', after: '', text: true },
    { name: 'Szöveg (LaTeX) (angol)', before: '', after: 'How many?', text: true },
  ]);
});

test('finds a problem\'s neighbours in its relay, none past either end', () => {
  expect(relayNeighbours(['a', 'b', 'c'], 'b')).toEqual({ previous: 'a', next: 'c', position: 2, count: 3 });
  expect(relayNeighbours(['a', 'b', 'c'], 'a')).toEqual({ next: 'b', position: 1, count: 3 });
  expect(relayNeighbours(['a', 'b', 'c'], 'c')).toEqual({ previous: 'b', position: 3, count: 3 });
  expect(relayNeighbours(['a', 'b', 'c'], 'd')).toBeUndefined();
});
