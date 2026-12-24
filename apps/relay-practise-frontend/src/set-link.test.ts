// @vitest-environment jsdom
import { practiceSets } from './practice-sets';
import { linkedSet, setInAddress, setSlug, showSetInAddress } from './set-link';

const ONLINE_20_D = 'u4lw7pcca1--20-online-d';

describe('setSlug', () => {
  it("is an id's readable end", () => {
    expect(setSlug(ONLINE_20_D)).toBe('20-online-d');
  });

  it('is the id itself when it has no random part', () => {
    expect(setSlug('reference-relay')).toBe('reference-relay');
  });
});

describe('linkedSet', () => {
  it.each(['20-online-d', ONLINE_20_D])('finds a listed set by %s', value => {
    expect(linkedSet(value)?.id).toBe(ONLINE_20_D);
  });

  it('finds the reference relay, which the selector does not list', () => {
    const id = '49tbhzl1jz--minta-valto';
    expect(linkedSet('minta-valto')?.id).toBe(id);
    expect(practiceSets.map(set => set.id)).not.toContain(id);
  });

  it('finds nothing for a set the site does not have', () => {
    expect(linkedSet('99-online-z')).toBeUndefined();
  });
});

describe('showSetInAddress', () => {
  it('names the set by its slug, keeping the other parameters', () => {
    window.history.replaceState(null, '', '/valto/?lang=en');
    showSetInAddress(ONLINE_20_D);
    expect(window.location.search).toBe('?lang=en&set=20-online-d');
    expect(setInAddress()).toBe('20-online-d');
  });

  it('drops the set, keeping the other parameters', () => {
    window.history.replaceState(null, '', '/valto/?set=20-online-d&lang=en');
    showSetInAddress(null);
    expect(window.location.search).toBe('?lang=en');
    expect(setInAddress()).toBeNull();
  });
});
