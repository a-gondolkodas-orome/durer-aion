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

/// A measurement as `/team/me` takes it now, the server that far ahead.
function measured(serverAheadMs = 0): TeamModelDto {
  return { clockOffsetMs: serverAheadMs, clockMeasuredAt: Date.now() } as TeamModelDto;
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
  forgetTeamState();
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
  setTeamState(measured(offset));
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

describe('at the end, online', () => {
  test('holds at zero until a measurement agrees the time is up', async () => {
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

  test('counts on if the measurement finds time left', async () => {
    setTeamState(measured());
    renderOnline(START.getTime() + 2 * 60 * 1000, () => Promise.resolve(measured(-HOUR)));

    await tick(2 * 60 + 2);
    expect(screen.getByText('00:59:58')).toBeInTheDocument();
  });

  test('tries a failed measurement again, a few seconds apart', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    setTeamState(measured());
    const getTeamState = renderOnline(START.getTime() + 2 * 60 * 1000, () => Promise.reject(new Error('offline')));

    act(() => { vi.advanceTimersByTime(2 * 60 * 1000); });
    await tick(12);
    expect(screen.getByText('00:00:00')).toBeInTheDocument();
    expect(getTeamState).toHaveBeenCalledTimes(3);
  });

  // Regression: a minute after the measurement that confirmed the end, the
  // clock held at zero again, and the board reopened as if time were left.
  test('a page measured after the end ends at once, and stays over', async () => {
    setTeamState(measured());
    const getTeamState = renderOnline(START.getTime() - 15000, () => Promise.resolve(measured()));
    expect(screen.getByText('XX:XX:XX')).toBeInTheDocument();

    await tick(3 * 60);
    expect(screen.getByText('XX:XX:XX')).toBeInTheDocument();
    expect(getTeamState).not.toHaveBeenCalled();
  });
});

// Fake timers' setSystemTime moves the wall clock alone, as a time sync, a
// hand or a sleep the monotonic clock stood still through does.
describe('a jump of the browser\'s clock', () => {
  test('is measured again', async () => {
    setTeamState(measured());
    const getTeamState = renderOnline(START.getTime() + 2 * HOUR, () => Promise.resolve(measured(-HOUR)));

    vi.setSystemTime(START.getTime() + HOUR);
    await tick(2);

    expect(getTeamState).toHaveBeenCalledOnce();
    expect(screen.getByText('01:59:58')).toBeInTheDocument();
    expect(screen.getByTestId('ReportIcon')).toBeInTheDocument();
  });

  // Regression: with the session gone, the page asked `/team/me` every few
  // seconds for as long as it was open.
  test('is measured once when the session is gone', async () => {
    setTeamState(measured());
    const getTeamState = renderOnline(START.getTime() + 2 * HOUR, () => Promise.resolve(null));

    vi.setSystemTime(START.getTime() + 10 * 60 * 1000);
    await tick(30);

    expect(getTeamState).toHaveBeenCalledOnce();
  });
});
