// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Countdown, useMsRemaining } from './Countdown';
import { setServerClock } from '../utils/server-clock-store';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const HOUR = 3600 * 1000;
const START = new Date('2026-11-14T15:00:00Z');

// A board as boardWrapper and InProgressRelay hold it: the match's end feeds
// useMsRemaining, and Countdown shows what it reads.
function Board(props: { end: number }) {
  return <Countdown msRemaining={useMsRemaining(new Date(props.end).toISOString())} />;
}

/// The server that far ahead, as `/team/me` leaves it.
function measured(serverAheadMs = 0) {
  setServerClock({ offsetMs: serverAheadMs });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(START);
});

afterEach(() => {
  vi.useRealTimers();
  // Unmounted first: the store is module state, and a board still mounted
  // would re-render as it is cleared.
  cleanup();
  setServerClock(undefined);
});

test('counts down once a second, by the browser\'s clock with no offset measured', () => {
  render(<Board end={START.getTime() + 2 * HOUR} />);
  expect(screen.getByText('02:00:00')).toBeInTheDocument();
  act(() => { vi.advanceTimersByTime(1000); });
  expect(screen.getByText('01:59:59')).toBeInTheDocument();
});

test('a later end, as an organiser adds minutes, shows at once', () => {
  const { rerender } = render(<Board end={START.getTime() + 2 * HOUR} />);
  rerender(<Board end={START.getTime() + 2 * HOUR + 10 * 60 * 1000} />);
  expect(screen.getByText('02:10:00')).toBeInTheDocument();
});

// The match ends by the server's clock; a browser an hour slow would otherwise
// show an hour too much.
test.each([
  [HOUR, '01:00:00', true],
  [3000, '01:59:57', false],
])('counts by the server\'s clock %i ms ahead, and warns only of a large offset', (offset, shown, warns) => {
  measured(offset);
  render(<Board end={START.getTime() + 2 * HOUR} />);
  expect(screen.getByText(shown)).toBeInTheDocument();
  expect(screen.queryByTestId('ReportIcon') !== null).toBe(warns);
});

// Regression: from 5 to 10 s past the end the time was formatted as a negative
// number, "-1:-1:-7".
test.each([0, -1000, -7000, -9999])('shows zero at %i ms, inside the grace for late answers', (msRemaining) => {
  render(<Board end={START.getTime() + msRemaining} />);
  expect(screen.getByText('00:00:00')).toBeInTheDocument();
});

test('runs past the grace without a reading from the server', () => {
  render(<Board end={START.getTime() + 2000} />);
  act(() => { vi.advanceTimersByTime(13000); });
  expect(screen.getByText('XX:XX:XX')).toBeInTheDocument();
});
