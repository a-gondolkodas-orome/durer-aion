// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Countdown, useMsRemaining } from './Countdown';
import { forgetTeamState, setTeamState } from '../hooks/team-state-store';
import type { TeamModelDto } from '../dto/TeamStateDto';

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

/// The page's team as `/team/me` answered, its clock that far behind the server's.
function serverAhead(clockOffsetMs: number) {
  setTeamState({ clockOffsetMs } as TeamModelDto);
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
  forgetTeamState();
});

test('shows the remaining time from the first render', () => {
  render(<Board end={START.getTime() + 2 * HOUR} />);
  expect(screen.getByText('02:00:00')).toBeInTheDocument();
});

test('counts down once a second', () => {
  render(<Board end={START.getTime() + 2 * HOUR} />);
  act(() => { vi.advanceTimersByTime(1000); });
  expect(screen.getByText('01:59:59')).toBeInTheDocument();
  act(() => { vi.advanceTimersByTime(60 * 1000); });
  expect(screen.getByText('01:58:59')).toBeInTheDocument();
});

test('a later end, as an organiser adds minutes, shows at once', () => {
  const { rerender } = render(<Board end={START.getTime() + 2 * HOUR} />);
  act(() => { vi.advanceTimersByTime(5000); });
  expect(screen.getByText('01:59:55')).toBeInTheDocument();
  rerender(<Board end={START.getTime() + 2 * HOUR + 10 * 60 * 1000} />);
  expect(screen.getByText('02:09:55')).toBeInTheDocument();
});

// The match ends by the server's clock; a browser an hour slow would otherwise
// show an hour too much.
test('counts by the server\'s clock when the browser\'s is off, and says so', () => {
  serverAhead(HOUR);
  render(<Board end={START.getTime() + 2 * HOUR} />);
  expect(screen.getByText('01:00:00')).toBeInTheDocument();
  expect(screen.getByTestId('ReportIcon')).toBeInTheDocument();
});

test('says nothing of a clock off by only a few seconds', () => {
  serverAhead(3000);
  render(<Board end={START.getTime() + 2 * HOUR} />);
  expect(screen.getByText('01:59:57')).toBeInTheDocument();
  expect(screen.queryByTestId('ReportIcon')).not.toBeInTheDocument();
});

// The local apps have no team state from a server: their match runs by the
// browser's clock.
test('counts by the browser\'s clock with no offset measured', () => {
  render(<Board end={START.getTime() + 2 * HOUR} />);
  expect(screen.getByText('02:00:00')).toBeInTheDocument();
  expect(screen.queryByTestId('ReportIcon')).not.toBeInTheDocument();
});

// Regression: from 5 to 10 s past the end the time was formatted as a negative
// number, "-1:-1:-7".
test.each([0, -1000, -7000, -9999])('shows zero at %i ms, inside the grace for late answers', (msRemaining) => {
  render(<Board end={START.getTime() + msRemaining} />);
  expect(screen.getByText('00:00:00')).toBeInTheDocument();
});

test('shows that the time is over once the grace is', () => {
  render(<Board end={START.getTime() - 10000} />);
  expect(screen.getByText('XX:XX:XX')).toBeInTheDocument();
});

test('runs past the end without a reading from the server', () => {
  render(<Board end={START.getTime() + 2000} />);
  act(() => { vi.advanceTimersByTime(13000); });
  expect(screen.getByText('XX:XX:XX')).toBeInTheDocument();
});
