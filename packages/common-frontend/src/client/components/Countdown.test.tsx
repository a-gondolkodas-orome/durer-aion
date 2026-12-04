// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Countdown, useMsRemaining } from './Countdown';
import { setServerClock } from '../utils/server-clock-store';
import { ClientRepoProvider } from '../client-repo-context';
import type { ClientRepository } from '../api-repository-interface';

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

/// A measurement taken now, the server that far ahead, as `/team/me` or
/// `/team/time` leaves it.
function measured(serverAheadMs = 0) {
  setServerClock({ offsetMs: serverAheadMs, measuredAt: Date.now() });
}

/// The online board: a repository to measure the server's time with again,
/// each time as `answer` does.
function renderOnline(end: number, answer: () => Promise<void>) {
  const measureClock = vi.fn(answer);
  render(<ClientRepoProvider value={{ measureClock } as unknown as ClientRepository}>
    <Board end={end} />
  </ClientRepoProvider>);
  return measureClock;
}

/// One act per second: act holds renders back until it ends, and each tick is
/// a render that may measure.
async function tick(seconds = 1) {
  for (let i = 0; i < seconds; i++) {
    await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
  }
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

// Online, the offset `/team/me` measured holds while nothing moves the
// browser's clock: the server's reading is taken as the request arrives.
test('measures no more over a whole match while the browser\'s clock runs steadily', async () => {
  measured(3000);
  const measureClock = renderOnline(START.getTime() + 2 * 60 * 1000, () => Promise.resolve());

  await tick(3 * 60);
  expect(screen.getByText('XX:XX:XX')).toBeInTheDocument();
  expect(measureClock).not.toHaveBeenCalled();
});

// Fake timers' setSystemTime moves the wall clock alone, as a time sync, a
// hand or a sleep the monotonic clock stood still through does.
describe('a jump of the browser\'s clock', () => {
  test('is measured again', async () => {
    measured();
    const measureClock = renderOnline(START.getTime() + 2 * HOUR, () => {
      measured(-HOUR);
      return Promise.resolve();
    });

    vi.setSystemTime(START.getTime() + HOUR);
    await tick(2);

    expect(measureClock).toHaveBeenCalledOnce();
    expect(screen.getByText('01:59:58')).toBeInTheDocument();
    expect(screen.getByTestId('ReportIcon')).toBeInTheDocument();
  });

  // The count does not wait for the measurement: the server decides lateness.
  test('counts on through a failed measurement, trying again a few seconds apart', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    measured();
    const measureClock = renderOnline(START.getTime() + 2 * HOUR, () => Promise.reject(new Error('offline')));

    vi.setSystemTime(START.getTime() + HOUR);
    await tick(12);

    expect(screen.getByText('00:59:48')).toBeInTheDocument();
    expect(measureClock).toHaveBeenCalledTimes(3);
  });
});
