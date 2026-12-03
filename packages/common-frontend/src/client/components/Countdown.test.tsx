// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Countdown, useMsRemaining } from './Countdown';
import { forgetTeamState, setTeamState } from '../hooks/team-state-store';
import type { TeamModelDto } from '../dto/TeamStateDto';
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

/// The page's team as `/team/me` answered, its clock that far behind the server's.
function serverAhead(clockOffsetMs: number) {
  setTeamState({ clockOffsetMs } as TeamModelDto);
}

/// A measurement as `/team/me` takes it now, the server that far ahead.
function measured(serverAheadMs = 0): TeamModelDto {
  return {
    clockOffsetMs: serverAheadMs,
    monotonicOffsetMs: Date.now() + serverAheadMs - performance.now(),
    clockMeasuredAt: performance.now(),
  } as TeamModelDto;
}

/// The online board: a repository to measure the server's time with again,
/// answering each time with what `answer` gives.
function renderOnline(end: number, answer: () => Promise<TeamModelDto | null>) {
  const getTeamState = vi.fn(answer);
  render(<ClientRepoProvider value={{ getTeamState } as unknown as ClientRepository}>
    <Board end={end} />
  </ClientRepoProvider>);
  return getTeamState;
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

// The wall clock can be set while the page is open, by a time sync or by
// hand; the count must not jump with it.
test('a browser clock set after the measurement moves neither the count nor the end', () => {
  setTeamState(measured());
  render(<Board end={START.getTime() + 2 * HOUR} />);
  // Fake timers set the wall clock alone, as a time sync does.
  vi.setSystemTime(START.getTime() + HOUR);
  act(() => { vi.advanceTimersByTime(1000); });
  expect(screen.getByText('01:59:59')).toBeInTheDocument();
  // The computer's own clock is now an hour off the server's.
  expect(screen.getByTestId('ReportIcon')).toBeInTheDocument();
});

describe('at the end, online', () => {
  test('holds at zero until a fresh measurement agrees the time is up', async () => {
    setTeamState(measured());
    let agree: (team: TeamModelDto) => void = () => undefined;
    const getTeamState = renderOnline(START.getTime() + 2 * 60 * 1000,
      () => new Promise(resolve => { agree = resolve; }));

    act(() => { vi.advanceTimersByTime(2 * 60 * 1000 + 15000); });
    expect(screen.getByText('00:00:00')).toBeInTheDocument();
    expect(getTeamState).toHaveBeenCalledOnce();

    await act(async () => { agree(measured()); });
    act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.getByText('XX:XX:XX')).toBeInTheDocument();
  });

  test('counts on if the fresh measurement finds time left', async () => {
    setTeamState(measured());
    renderOnline(START.getTime() + 2 * 60 * 1000, () => Promise.resolve(measured(-HOUR)));

    await act(async () => { await vi.advanceTimersByTimeAsync(2 * 60 * 1000 + 1000); });
    act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.getByText('00:59:58')).toBeInTheDocument();
  });

  test('tries a failed measurement again, a few seconds apart', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    setTeamState(measured());
    const getTeamState = renderOnline(START.getTime() + 2 * 60 * 1000, () => Promise.reject(new Error('offline')));

    act(() => { vi.advanceTimersByTime(2 * 60 * 1000); });
    // One act per second: act holds renders back until it ends, and each
    // tick is a render that may try again.
    for (let i = 0; i < 12; i++) {
      await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
    }
    expect(screen.getByText('00:00:00')).toBeInTheDocument();
    expect(getTeamState).toHaveBeenCalledTimes(3);
  });

  // A board loaded after the end measured on its load: nothing to wait for.
  test('a page whose measurement is fresh ends at once', () => {
    setTeamState(measured());
    const getTeamState = renderOnline(START.getTime() - 15000, () => Promise.resolve(measured()));
    expect(screen.getByText('XX:XX:XX')).toBeInTheDocument();
    expect(getTeamState).not.toHaveBeenCalled();
  });
});

// The monotonic clock may stand still while the computer sleeps.
test('a page shown again measures the server\'s time again', async () => {
  setTeamState(measured());
  const getTeamState = renderOnline(START.getTime() + 2 * HOUR, () => Promise.resolve(measured(-HOUR)));

  await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
  act(() => { vi.advanceTimersByTime(1000); });

  expect(getTeamState).toHaveBeenCalledOnce();
  // The server an hour behind what the page had measured.
  expect(screen.getByText('02:59:59')).toBeInTheDocument();
});

// Regression: a minute after the measurement that confirmed the end, the
// clock held at zero again, and the board reopened as if time were left.
test('stays over once a fresh measurement has confirmed the end', async () => {
  setTeamState(measured());
  const getTeamState = renderOnline(START.getTime() - 15000, () => Promise.resolve(measured()));
  expect(screen.getByText('XX:XX:XX')).toBeInTheDocument();

  for (let i = 0; i < 180; i++) {
    await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
  }
  expect(screen.getByText('XX:XX:XX')).toBeInTheDocument();
  expect(getTeamState).not.toHaveBeenCalled();
});

// The monotonic clock may stand still while the computer sleeps, with the
// tab visible throughout; its wall clock moving away from it says so.
test('measures again when the two clocks move apart', async () => {
  setTeamState(measured());
  const getTeamState = renderOnline(START.getTime() + 2 * HOUR, () => Promise.resolve(measured()));

  // Ten minutes of sleep: the wall clock moved, the monotonic one did not.
  vi.setSystemTime(Date.now() + 10 * 60 * 1000);
  await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
  await act(async () => { await vi.advanceTimersByTimeAsync(1000); });

  expect(getTeamState).toHaveBeenCalledOnce();
  expect(screen.getByText('01:49:58')).toBeInTheDocument();
  expect(screen.queryByTestId('ReportIcon')).not.toBeInTheDocument();
});

// Regression: after a sleep the count ran on the monotonic clock that had
// stood still, showing the sleep's length as time left, until a measurement
// got through.
test('counts the lesser of the two clocks until a measurement says which moved', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  setTeamState(measured());
  renderOnline(START.getTime() + 2 * HOUR, () => Promise.reject(new Error('offline')));

  vi.setSystemTime(Date.now() + 10 * 60 * 1000);
  await act(async () => { await vi.advanceTimersByTimeAsync(1000); });

  expect(screen.getByText('01:49:59')).toBeInTheDocument();
});

// Regression: with the session gone, the clocks stayed apart and the page
// asked `/team/me` every few seconds for as long as it was open.
test('measures once when the clocks move apart and the session is gone', async () => {
  setTeamState(measured());
  const getTeamState = renderOnline(START.getTime() + 2 * HOUR, () => Promise.resolve(null));

  vi.setSystemTime(Date.now() + 10 * 60 * 1000);
  for (let i = 0; i < 30; i++) {
    await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
  }

  expect(getTeamState).toHaveBeenCalledOnce();
});
