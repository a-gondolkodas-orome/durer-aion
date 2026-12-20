// cspell:ignore labelledby
// A page's open tab, kept in `?tab=`, so a reload or a shared link opens the
// same one: the admin page's and a teacher's (#573). The first of `tabs` is
// the default, which leaves the parameter out; anything else in it is read as
// the default.

export function tabFromUrl<Tab extends string>(tabs: readonly Tab[]): Tab {
  const tab = new URLSearchParams(window.location.search).get('tab');
  return tabs.find(it => it === tab) ?? tabs[0];
}

export function tabToUrl<Tab extends string>(tabs: readonly Tab[], tab: Tab) {
  const url = new URL(window.location.href);
  if (tab === tabs[0]) {
    url.searchParams.delete('tab');
  } else {
    url.searchParams.set('tab', tab);
  }
  window.history.replaceState(window.history.state, '', url);
}

/** The props of `panel`'s tab, whose page names its tabs by `prefix`. */
export const tabProps = (prefix: string, panel: string) => ({
  value: panel, id: `${prefix}-tab-${panel}`, 'aria-controls': `${prefix}-panel-${panel}`,
});

// Every panel stays mounted, so a grid keeps its filter, sort and page — and
// an import the join codes it holds — while another tab is open. Not
// `display: none`: the DataGrid measures its parent on every resize, and a zero
// width logs an error and lays it out for 0px.
export const panelProps = (prefix: string, panel: string, open: string) => ({
  role: 'tabpanel',
  id: `${prefix}-panel-${panel}`,
  'aria-labelledby': `${prefix}-tab-${panel}`,
  sx: panel === open ? {} : { visibility: 'hidden', height: 0, overflow: 'hidden' },
});
