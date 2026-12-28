// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
// `toBeInTheDocument` and friends.
import '@testing-library/jest-dom';
import { useState } from 'react';
import { windowTime } from '../utils/window-time';
import { WindowTimeField } from './WindowTimeField';

const onChange = vi.fn();
function Field({ initial = '' }: { initial?: string }) {
  const [value, setValue] = useState(initial);
  return <WindowTimeField label="Kezdete" value={value} onChange={(next) => { onChange(next); setValue(next); }}/>;
}
const input = () => screen.getByLabelText<HTMLInputElement>('Kezdete');
/// What a browser says of a date half filled in; jsdom has no such state.
const halfFilled = (badInput: boolean) => {
  Object.defineProperty(input(), 'validity', { configurable: true, value: { badInput } });
};

beforeEach(() => { onChange.mockClear(); });

test('reports the picked time with the browser\'s offset', () => {
  render(<Field/>);
  fireEvent.change(input(), { target: { value: '2026-11-21T15:00' } });
  expect(onChange).toHaveBeenLastCalledWith(windowTime(new Date('2026-11-21T15:00')));
  expect(input()).toHaveValue('2026-11-21T15:00');
});

test('leaves a year alone while it is being typed', () => {
  render(<Field/>);
  fireEvent.change(input(), { target: { value: '0002-11-21T15:00' } });
  expect(input()).toHaveValue('0002-11-21T15:00');
});

test('does not touch a stored time that is only looked at', () => {
  render(<Field initial="2026-11-20T15:00:30+05:30"/>);
  fireEvent.blur(input());
  expect(onChange).not.toHaveBeenCalled();
});

// Reported as empty, a half-filled end would save as a window with no end.
test('reports a half-filled time as no time, not as empty, until it is cleared', () => {
  render(<Field/>);
  halfFilled(true);
  fireEvent.blur(input());
  expect(onChange).toHaveBeenLastCalledWith('hiányos');
  expect(input()).toHaveAccessibleDescription('Hiányos vagy hibás időpont.');
  halfFilled(false);
  fireEvent.blur(input());
  expect(onChange).toHaveBeenLastCalledWith('');
});
