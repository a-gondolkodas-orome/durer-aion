import { servedSets } from './practice-sets';

// A practice set's link, `?set=20-online-d`: the selector opens with that set
// chosen, and shows what it has chosen in the address, so the address is the
// link to share. The round itself starts only from the button.
const SET_PARAM = 'set';

/** The readable end of a set's id, after the random part:
 *  `u4lw7pcca1--20-online-d` is `20-online-d`. An id without one is itself. */
export const setSlug = (id: string): string => {
  const at = id.indexOf('--');
  return at === -1 ? id : id.slice(at + 2);
};

/** The set a link names, by its slug or by its whole id, an unlisted one too. */
export const linkedSet = (value: string) =>
  servedSets.find(({ id }) => id === value || setSlug(id) === value);

/** What the address names as its set, whether the site has it or not; null
 *  when it names none. */
export const setInAddress = (): string | null =>
  new URLSearchParams(window.location.search).get(SET_PARAM);

/** Names the chosen set in the address, or none, leaving its other parameters
 *  as they are. A replace, not a push: Back leaves the page rather than
 *  stepping through the selector's changes. */
export const showSetInAddress = (id: string | null) => {
  const url = new URL(window.location.href);
  if (id === null) {
    url.searchParams.delete(SET_PARAM);
  } else {
    url.searchParams.set(SET_PARAM, setSlug(id));
  }
  if (url.href !== window.location.href) {
    window.history.replaceState(window.history.state, '', url);
  }
};
