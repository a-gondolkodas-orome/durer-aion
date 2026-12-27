// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { forgetTeamState, setTeamState, subscribe, useTeamStateValue } from './team-state-store';
import { TeamModelDto } from '../dto/TeamStateDto';

// Module state rather than per-provider state — see the note atop
// team-state-store.ts. Every test starts from the logged-out snapshot. This
// hook runs before Testing Library's own cleanup, so the components the test
// rendered are still mounted and the reset re-renders them: `act` for the same
// reason the writes below need it.
afterEach(() => {
  act(() => setTeamState(null));
});

const team = (id: string) => ({ id } as unknown as TeamModelDto);

// The store is written from plain callbacks, not from an event handler React
// knows about, so every write goes through `act` for the re-render it schedules
// to be flushed before the assertion.
const set = (next: TeamModelDto | null) => act(() => setTeamState(next));

// "Not known yet" and "logged out" are told apart, or a reload shows a
// logged-in team the login form until `team/me` answers (#777).
test('the team is unknown, not logged out, until the first answer', () => {
  act(() => forgetTeamState());
  const { result } = renderHook(() => useTeamStateValue());
  expect(result.current).toBeUndefined();

  set(null);

  expect(result.current).toBeNull();
});

test('a subscribed component sees the new team', () => {
  const { result } = renderHook(() => useTeamStateValue());

  set(team('a'));

  expect(result.current).toEqual(team('a'));
});

// The guard that matters for useSyncExternalStore: an unchanged snapshot must
// not re-render, or a store that rebuilt its value would loop forever.
test('setting the same value again does not re-render', () => {
  const renders = vi.fn();
  const same = team('a');
  renderHook(() => {
    renders();
    return useTeamStateValue();
  });

  set(same);
  const rendersAfterChange = renders.mock.calls.length;
  // The change above must have caused one, or the comparison below is vacuous.
  expect(rendersAfterChange).toBeGreaterThan(1);

  set(same);

  expect(renders.mock.calls.length).toBe(rendersAfterChange);
});

// Tested without a component, since React never re-renders an unmounted one
// whether or not the store still calls its listener.
test('a listener that unsubscribed is no longer called', () => {
  const listener = vi.fn();
  const unsubscribe = subscribe(listener);
  set(team('a'));
  expect(listener).toHaveBeenCalledOnce();

  unsubscribe();
  set(team('b'));

  expect(listener).toHaveBeenCalledOnce();
});
