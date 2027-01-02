// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ExerciseTask } from './ExerciseTask';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  Trans: () => null,
}));

const task = (pictureUrl: string | null) =>
  <ExerciseTask task="" serial={1} availablePoints={3} pictureUrl={pictureUrl} />;

const enlarge = () => fireEvent.click(screen.getByRole('button', { name: 'relay.taskImage' }));

test('clicking the task image enlarges it, and clicking it again shrinks it back', async () => {
  render(task('https://example.com/figure.png'));
  enlarge();
  const enlarged = within(screen.getByRole('dialog')).getByRole('img', { name: 'relay.taskImage' });
  expect(enlarged).toHaveAttribute('src', 'https://example.com/figure.png');

  fireEvent.click(enlarged);
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});

test('the close button shrinks the enlarged image back', async () => {
  render(task('https://example.com/figure.png'));
  enlarge();
  fireEvent.click(screen.getByRole('button', { name: 'general.close' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});

test('a task without an image shows no image button or hint', () => {
  render(task(null));
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
  expect(screen.queryByText('relay.zoomImage')).not.toBeInTheDocument();
});

test('HTML in a task is shown as text, never added to the page', () => {
  const text = 'Ha $a<b$, akkor <img src="x" onerror="alert(1)">';
  const { container } = render(<ExerciseTask task={text} serial={1} availablePoints={3} pictureUrl={null} />);
  const latex = container.querySelector('latex-js');
  expect(latex).toHaveTextContent(text);
  expect(latex?.children).toHaveLength(0);
});

test('a changed task gets a new element, since latex.js reads the text only once', () => {
  const exercise = (text: string) => <ExerciseTask task={text} serial={1} availablePoints={3} pictureUrl={null} />;
  const { container, rerender } = render(exercise('Első'));
  const first = container.querySelector('latex-js');
  rerender(exercise('Második'));
  expect(container.querySelector('latex-js')).not.toBe(first);
  expect(container.querySelector('latex-js')).toHaveTextContent('Második');
});
