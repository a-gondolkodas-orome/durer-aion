// @vitest-environment jsdom
import React from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
// `toBeInTheDocument` and friends.
import '@testing-library/jest-dom';
import { SWRConfig } from 'swr';
import { ThemeProvider } from '@mui/material/styles';
import { AdminRepoProvider, ClientRepoProvider } from '../client-repo-context';
import { MockClientRepository } from '../mock-client-repository';
import { BundleImportResultDto, MatchStateDto, TeamImportResultDto, TeamModelDto } from '../dto/TeamStateDto';
import type { CompetitionConfig } from 'schemas';
import type { ReviewedBundle } from './bundle-review';
import { Layout } from './Layout';
import { Admin } from './Admin';
import { localInputValue, windowTime, windowTimeText } from '../utils/window-time';
import { formatTime } from '../utils/DateFormatter';
import { I18nError } from '../utils/i18n-error';

// A finished relay's dialog shows the result tables, which are translated; without
// an i18next instance react-i18next warns on the console, which the setup
// file fails the test for.
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

// The grid measures its container and jsdom lays nothing out, so the real one
// reports a zero width to the console — which the setup file counts as a
// failure. What this file is about is what the page does around the grid, so
// the grid is a list of the rows it was handed, with the buttons the page puts
// in each row.
// The columns each grid was last given, so a test can read what its CSV
// export would hold.
const grids = vi.hoisted(() => ({ columns: [] as { field: string, disableExport?: boolean }[][] }));
vi.mock('@mui/x-data-grid', () => {
  interface Row { id: string, teamName: string }
  interface Column { field: string, disableExport?: boolean, renderCell?: (params: { row: Row }) => React.ReactNode }
  return {
    DataGrid: (props: {
      rows: Row[], columns: Column[],
      slots?: { toolbar?: React.ComponentType<object> }, slotProps?: { toolbar?: object },
    }) => { grids.columns.push(props.columns); return (<>
      {props.slots?.toolbar && <props.slots.toolbar {...props.slotProps?.toolbar}/>}
      <ul>
        {props.rows.map(row => (
          <li key={row.id}>
            {row.teamName}
            {props.columns.filter(column => column.renderCell).map(column => (
              <span key={column.field}>{column.renderCell?.({ row })}</span>
            ))}
          </li>
        ))}
      </ul>
    </>); },
    ExportCsv: () => null,
    Toolbar: (props: { children: React.ReactNode }) => <div>{props.children}</div>,
  };
});

const team = (teamId: string, teamName: string): TeamModelDto => ({
  teamId,
  teamName,
  competitionId: 'mkhi1nnoim--20-online-c',
  credentials: 'credentials',
  pageState: 'HOME',
  relayMatch: { state: 'NOT STARTED' },
  strategyMatch: { state: 'NOT STARTED' },
});

const alpha = team('8eae8669-125c-42e5-8b49-89afbac31679', 'Alpha');

const LATER = '2026-09-07T10:00:00.123Z';
const EARLIER = '2026-09-07T09:00:00.456Z';

let repo: MockClientRepository;

const COMPETITION_C = 'mkhi1nnoim--20-online-c';

beforeEach(() => {
  repo = new MockClientRepository();
  vi.spyOn(repo, 'getCompetitions').mockResolvedValue([
    { id: COMPETITION_C, metadata: { kind: 'competition', edition: 20, round: 'online', category: 'C' }, storedIn: 'code' },
    { id: 'u4lw7pcca1--20-online-d', metadata: { kind: 'competition', edition: 20, round: 'online', category: 'D' },
      storedIn: 'code' },
  ]);
  // The open tab is read from the URL, which jsdom keeps between tests.
  window.history.replaceState(null, '', '/admin');
});

afterEach(() => {
  vi.restoreAllMocks();
});

// `Layout` merges its own theme into the surrounding one, and carries the
// snackbar provider the page reports through — same as in the apps.
const outerTheme = { palette: { primary: { main: '#11009E', contrastText: '#fff' } } };

// A fresh SWR cache per render: the list's key is the same in every test, and
// a cached list would stand in for the one the test's repository serves.
const renderAdmin = (teamId?: string) =>
  render(
    <ThemeProvider theme={outerTheme}>
      <ClientRepoProvider value={repo}>
        <AdminRepoProvider value={repo}>
          <SWRConfig value={{ provider: () => new Map() }}>
            <Layout>
              <Admin teamId={teamId}/>
            </Layout>
          </SWRConfig>
        </AdminRepoProvider>
      </ClientRepoProvider>
    </ThemeProvider>
  );

const openTeamWithRelay = (relayMatch: TeamModelDto['relayMatch']) => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([{ ...alpha, relayMatch }]);
  renderAdmin(alpha.teamId);
};

const gameState = (points: number, end: string | Date): MatchStateDto => ({
  G: { points, end: new Date(end).toISOString() } as MatchStateDto['G'],
  ctx: {} as MatchStateDto['ctx'],
  deltalog: [],
});

const inAnHour = () => new Date(Date.now() + 60 * 60 * 1000);

const total = () => screen.getByTestId('teamTotal');

// The list's score is `G.points` as of the list; an answer judged just past
// the end can raise it while the dialog is open.
test('the team dialog totals the game\'s points as it fetches them, not the list\'s score', async () => {
  vi.spyOn(repo, 'getMatchState').mockResolvedValue(gameState(7, LATER));
  openTeamWithRelay({ state: 'FINISHED', matchID: 'relay-match', startAt: new Date(EARLIER), endAt: new Date(LATER), score: 5 });

  await waitFor(() => expect(total()).toHaveTextContent('7 pont'));
  expect(repo.getMatchState).toHaveBeenCalledOnce();
});

test('the team dialog shows the total so far as not final while a match is in progress', async () => {
  vi.spyOn(repo, 'getMatchState').mockResolvedValue(gameState(4, inAnHour()));
  openTeamWithRelay({ state: 'IN PROGRESS', matchID: 'relay-match', startAt: new Date(EARLIER), endAt: inAnHour() });

  await waitFor(() => expect(total()).toHaveTextContent('4 pont'));
  expect(screen.getByText('nem végleges')).toBeInTheDocument();
  expect(screen.getByText('váltó 4, még tart + stratégia 0 (nem kezdte el)')).toBeInTheDocument();
});

test('the team dialog calls the total final once both matches have finished', async () => {
  vi.spyOn(repo, 'getMatchState').mockResolvedValue(gameState(6, LATER));
  const finished = (matchID: string) => ({ state: 'FINISHED' as const, matchID, startAt: new Date(EARLIER), endAt: new Date(LATER), score: 6 });
  vi.spyOn(repo, 'getAll').mockResolvedValue([{ ...alpha, relayMatch: finished('relay-match'), strategyMatch: finished('strategy-match') }]);
  renderAdmin(alpha.teamId);

  await waitFor(() => expect(total()).toHaveTextContent('12 pont'));
  expect(screen.getByText('Összesen')).toBeInTheDocument();
  expect(screen.queryByText('nem végleges')).not.toBeInTheDocument();
});

test('the team dialog says when neither match has started', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([alpha]);
  renderAdmin(alpha.teamId);

  expect(await screen.findByText('még egyik fordulót sem kezdték el')).toBeInTheDocument();
  expect(total()).toHaveTextContent('0 pont');
});

test('the team dialog totals the list\'s score when the match state cannot be fetched', async () => {
  vi.spyOn(repo, 'getMatchState').mockRejectedValue(new Error('Váratlan hiba történt'));
  openTeamWithRelay({ state: 'FINISHED', matchID: 'relay-match', startAt: new Date(EARLIER), endAt: new Date(LATER), score: 5 });

  await waitFor(() => expect(total()).toHaveTextContent('5 pont'));
});

// A failed request used to render exactly like one still loading: nothing.
test('the team dialog says when the match state cannot be fetched', async () => {
  vi.spyOn(repo, 'getMatchState').mockRejectedValue(new Error('Váratlan hiba történt'));
  openTeamWithRelay({ state: 'IN PROGRESS', matchID: 'relay-match', startAt: new Date(EARLIER), endAt: inAnHour() });

  expect(await screen.findByText('A játék állását nem sikerült betölteni.')).toBeInTheDocument();
});

// The countdown started from a placeholder 10 s, and once at zero it waited
// for a server reading the dialog never takes, ignoring the minutes an
// organiser added.
test('a running match\'s remaining time starts from its end', async () => {
  const end = new Date(Date.now() + 30 * 60 * 1000);
  vi.spyOn(repo, 'getMatchState').mockResolvedValue(gameState(0, end));
  openTeamWithRelay({ state: 'IN PROGRESS', matchID: 'relay-match', startAt: new Date(EARLIER), endAt: end });

  expect(await screen.findByTestId('relayRemaining')).toHaveTextContent(/^00:(29:5\d|30:00)$/);
});

test('a countdown that has reached zero follows the minutes added to it', async () => {
  const end = new Date(Date.now() + 1500);
  vi.spyOn(repo, 'getMatchState').mockResolvedValue(gameState(0, end));
  openTeamWithRelay({ state: 'IN PROGRESS', matchID: 'relay-match', startAt: new Date(EARLIER), endAt: end });

  const remaining = await screen.findByTestId('relayRemaining');
  await waitFor(() => expect(remaining).toHaveTextContent('00:00:00'), { timeout: 3000 });
  // The clock ticks on meanwhile, so the wait is inside act.
  await act(() => new Promise(resolve => setTimeout(resolve, 1200)));

  vi.spyOn(repo, 'getMatchState').mockResolvedValue(gameState(0, new Date(end.getTime() + 60 * 60 * 1000)));
  vi.spyOn(repo, 'addMinutes').mockResolvedValue('');
  fireEvent.change(screen.getByPlaceholderText('perc'), { target: { value: '60' } });
  fireEvent.click(screen.getByRole('button', { name: 'Hozzáadás' }));
  const confirm = await screen.findByRole('dialog', { name: 'Idő hozzáadása' });
  fireEvent.click(within(confirm).getByRole('button', { name: 'Hozzáadás' }));

  await waitFor(() => expect(screen.getByTestId('relayRemaining')).toHaveTextContent(/^(00:59:5\d|01:00:0\d)$/), { timeout: 3000 });
}, 10000);

test('a finished relay\'s max comes from its status, without the match state', async () => {
  vi.spyOn(repo, 'getMatchState').mockRejectedValue(new Error('Váratlan hiba történt'));
  openTeamWithRelay({
    state: 'FINISHED', matchID: 'relay-match', startAt: new Date(EARLIER), endAt: new Date(LATER), score: 5,
    relayResults: [{ maxPoints: 3, points: 3, trySeconds: [60] }, { maxPoints: 4, points: 2, trySeconds: [30, 40] }],
  });

  expect(await screen.findByText('/ 7')).toBeInTheDocument();
});

test('a finished match shows no remaining time', async () => {
  vi.spyOn(repo, 'getMatchState').mockResolvedValue(gameState(7, LATER));
  openTeamWithRelay({ state: 'FINISHED', matchID: 'relay-match', startAt: new Date(EARLIER), endAt: new Date(LATER), score: 7 });

  expect(await screen.findByText('Kezdés')).toBeInTheDocument();
  expect(screen.queryByText('Hátralévő idő')).not.toBeInTheDocument();
});

// #746: a match finished early shows when it ended beside its scheduled end.
test('a match finished early shows when it ended, as well as its scheduled end', async () => {
  vi.spyOn(repo, 'getMatchState').mockResolvedValue({ ...gameState(7, LATER), G: { ...gameState(7, LATER).G, finishedAt: EARLIER } });
  openTeamWithRelay({ state: 'FINISHED', matchID: 'relay-match', startAt: new Date(EARLIER), endAt: new Date(EARLIER), score: 7 });

  expect((await screen.findByText('Befejezve')).nextElementSibling).toHaveTextContent(formatTime(new Date(EARLIER)));
  expect(screen.getByText('Vége').nextElementSibling).toHaveTextContent(formatTime(new Date(LATER)));
});

test('a match that ran out of time shows only its scheduled end', async () => {
  vi.spyOn(repo, 'getMatchState').mockResolvedValue(gameState(7, LATER));
  openTeamWithRelay({ state: 'FINISHED', matchID: 'relay-match', startAt: new Date(EARLIER), endAt: new Date(LATER), score: 7 });

  expect(await screen.findByText('Vége')).toBeInTheDocument();
  expect(screen.queryByText('Befejezve')).not.toBeInTheDocument();
});

// The button did nothing at all when the request was refused.
test('a refused logs request is reported', async () => {
  vi.spyOn(repo, 'getMatchState').mockResolvedValue(gameState(4, inAnHour()));
  vi.spyOn(repo, 'getMatchLogs').mockRejectedValue(new Error('network down'));
  openTeamWithRelay({ state: 'IN PROGRESS', matchID: 'relay-match', startAt: new Date(EARLIER), endAt: inAnHour() });

  fireEvent.click(await screen.findByText('Logok lekérése'));

  expect(await screen.findByText('error.unexpected')).toBeInTheDocument();
});

test('the logs keep their line breaks and indentation', async () => {
  const state = gameState(4, inAnHour());
  vi.spyOn(repo, 'getMatchState').mockResolvedValue(state);
  vi.spyOn(repo, 'getMatchLogs').mockResolvedValue(state);
  openTeamWithRelay({ state: 'IN PROGRESS', matchID: 'relay-match', startAt: new Date(EARLIER), endAt: inAnHour() });

  fireEvent.click(await screen.findByText('Logok lekérése'));

  const logs = await screen.findByText(/^\{\s+"/, { selector: 'pre' });
  expect(logs.textContent).toBe(JSON.stringify(state, null, 2));
  expect(logs.textContent).toContain('\n  "');
});

test('the team dialog names the page the team is on', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([{ ...alpha, pageState: 'DISCLAIMER' }]);
  renderAdmin(alpha.teamId);

  // The raw value glosses the label, before what the page means for the team.
  const label = await screen.findByText('Tájékoztató oldalon');
  expect(label.parentElement).toHaveTextContent(/^Most: Tájékoztató oldalon \(DISCLAIMER\) · még nem indíthat játékot$/);
});

// 15:00 as picked in the field, with the browser's offset.
const OWN = windowTime(new Date('2026-11-21T15:00'));

test('the team dialog gives the team a start window of its own, and takes it away', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([alpha]);
  const setStartWindow = vi.spyOn(repo, 'setStartWindow')
    .mockImplementation((_teamId, window) => Promise.resolve({ ...alpha, startOpensAt: window.opensAt, startClosesAt: window.closesAt }));
  renderAdmin(alpha.teamId);

  expect(await screen.findByText('Nincs saját ablaka: a versenye ablakában indíthat.')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Kezdete'), { target: { value: '2026-11-21T15:00' } });
  fireEvent.click(screen.getByRole('button', { name: 'Mentés' }));

  await waitFor(() => {
    expect(screen.getByTestId('startWindowSummary')).toHaveTextContent(`Saját ablaka van, a versenyé helyett: ${windowTimeText(OWN)} után.`);
  });
  expect(setStartWindow).toHaveBeenCalledWith(alpha.teamId, { opensAt: OWN, closesAt: null });

  fireEvent.click(screen.getByRole('button', { name: 'Saját ablak törlése' }));
  expect(await screen.findByText('Nincs saját ablaka: a versenye ablakában indíthat.')).toBeInTheDocument();
  expect(setStartWindow).toHaveBeenLastCalledWith(alpha.teamId, { opensAt: null, closesAt: null });
});

// The team's own window replaces its competition's, so the card names that one too.
test('the team dialog names the competition window a team\'s own replaces', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([alpha]);
  vi.spyOn(repo, 'getCompetitions').mockResolvedValue([
    { id: COMPETITION_C, metadata: { kind: 'competition', edition: 20, round: 'online', category: 'C' },
      startWindow: { opensAt: '2026-11-20T15:00+01:00', closesAt: '2026-11-20T21:30+01:00' }, configStartWindow: null,
      storedIn: 'code' },
  ]);
  vi.spyOn(repo, 'setStartWindow')
    .mockImplementation((_teamId, window) => Promise.resolve({ ...alpha, startOpensAt: window.opensAt, startClosesAt: window.closesAt }));
  renderAdmin(alpha.teamId);

  // Read out in the browser's time zone, then as stored.
  const competitionWindow = `${windowTimeText('2026-11-20T15:00+01:00')} – ${windowTimeText('2026-11-20T21:30+01:00')}`;
  const summary = await screen.findByTestId('startWindowSummary');
  await waitFor(() => {
    expect(summary).toHaveTextContent(`Nincs saját ablaka: a versenye ablakában indíthat, ${competitionWindow}.`);
  });
  fireEvent.change(screen.getByLabelText('Kezdete'), { target: { value: '2026-11-21T15:00' } });
  fireEvent.click(screen.getByRole('button', { name: 'Mentés' }));

  await waitFor(() => {
    expect(summary).toHaveTextContent(`Saját ablaka van, a versenyé helyett: ${windowTimeText(OWN)} után. `
      + `A verseny ablaka, amit felülír: ${competitionWindow}.`);
  });
});

test('the team dialog fills a start window field with the current time, to edit from', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([alpha]);
  renderAdmin(alpha.teamId);

  fireEvent.click(await screen.findByRole('button', { name: 'Kezdete: most' }));

  // The field drops the seconds.
  const filled = screen.getByLabelText<HTMLInputElement>('Kezdete').value;
  expect(Math.abs(Date.parse(filled) - Date.now())).toBeLessThanOrEqual(120_000);
});

test('the team dialog refuses a start window with no start, without asking the server', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([alpha]);
  const setStartWindow = vi.spyOn(repo, 'setStartWindow');
  renderAdmin(alpha.teamId);

  fireEvent.change(await screen.findByLabelText('Kezdete'), { target: { value: '' } });
  fireEvent.click(screen.getByRole('button', { name: 'Mentés' }));

  expect(await screen.findByText(/^A kezdet kötelező/)).toBeInTheDocument();
  expect(setStartWindow).not.toHaveBeenCalled();
});

test('a match that has not started cannot be reset', async () => {
  vi.spyOn(repo, 'getMatchState').mockResolvedValue(gameState(7, LATER));
  openTeamWithRelay({ state: 'FINISHED', matchID: 'relay-match', startAt: new Date(EARLIER), endAt: new Date(LATER), score: 7 });

  expect(await screen.findByRole('button', { name: 'Váltó reset' })).toBeEnabled();
  expect(screen.getByRole('button', { name: 'Stratégia reset' })).toBeDisabled();
});

// A live game counts as a try when it starts and is recorded when it ends.
test('the team dialog says which live strategy game is still being played', async () => {
  vi.spyOn(repo, 'getMatchState').mockResolvedValue({
    ...gameState(0, inAnHour()),
    G: { points: 0, end: inAnHour().toISOString(), numberOfTries: 4, liveResults: ['lost', 'won', 'lost'] } as MatchStateDto['G'],
  });
  vi.spyOn(repo, 'getAll').mockResolvedValue([{
    ...alpha,
    strategyMatch: { state: 'IN PROGRESS', matchID: 'strategy-match', startAt: new Date(EARLIER), endAt: inAnHour() },
  }]);
  renderAdmin(alpha.teamId);

  expect(await screen.findByText('A 4. játszma most tart, a táblázatba a végén kerül be.')).toBeInTheDocument();
});

test('a team\'s own tab is titled with its name and links back to the list', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([alpha]);
  renderAdmin(alpha.teamId);

  expect(await screen.findByRole('heading', { level: 1, name: 'Alpha' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 2, name: 'Váltó' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Admin felület' })).toHaveAttribute('href', '/admin');
});

test('the team dialog opened from the list is titled with the team, the list by the header alone', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([alpha]);
  renderAdmin();

  fireEvent.click(await screen.findByText('Szerkesztés'));

  expect(await screen.findByRole('dialog', { name: 'Alpha' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 2, name: 'Alpha' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 3, name: 'Váltó' })).toBeInTheDocument();
  // The header, which Main renders, names the page: nothing here repeats it.
  expect(screen.queryByText('Admin felület')).not.toBeInTheDocument();
});

test('the team dialog shows the email and the join code only on request, each on its own', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([{ ...alpha, email: 'alpha@example.com', joinCode: '123-4567-890' }]);
  renderAdmin(alpha.teamId);

  const [showEmail] = await screen.findAllByText('Mutasd');
  expect(screen.queryByText(/alpha@example\.com/)).not.toBeInTheDocument();

  fireEvent.click(showEmail);

  expect(screen.getByText(/alpha@example\.com/)).toBeInTheDocument();
  expect(screen.queryByText(/123-4567-890/)).not.toBeInTheDocument();

  fireEvent.click(screen.getByText('Elrejtés'));

  expect(screen.queryByText(/alpha@example\.com/)).not.toBeInTheDocument();
});

// Both are optional in the import, which stores an empty string; a database
// loaded before that holds null.
test.each([
  ['empty', ''],
  ['null', null],
])('a team whose email and notes are %s lists and opens like any other', async (_, missing) => {
  const bare = { ...alpha, email: missing, other: missing } as unknown as TeamModelDto;
  vi.spyOn(repo, 'getAll').mockResolvedValue([bare]);
  renderAdmin();

  fireEvent.click(await screen.findByText('Szerkesztés'));
  const dialog = await screen.findByRole('dialog');
  fireEvent.click(within(dialog).getAllByText('Mutasd')[0]);

  expect(within(dialog).getByText('—')).toBeInTheDocument();
});

test('the team list, with the add-time form, and the stats are on two tabs, the list first', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([alpha]);
  renderAdmin();

  expect(await screen.findByRole('link', { name: 'Alpha' })).toBeVisible();
  expect(screen.getByText('Hozzáadás')).toBeVisible();
  expect(screen.getByText('még nem kezdte el')).not.toBeVisible();

  fireEvent.click(screen.getByRole('tab', { name: 'Statisztika' }));

  expect(screen.getByText('még nem kezdte el')).toBeVisible();
  expect(screen.queryByRole('link', { name: 'Alpha' })).not.toBeInTheDocument();
  expect(screen.getByText('Hozzáadás')).not.toBeVisible();
  expect(window.location.search).toBe('?tab=stats');

  fireEvent.click(screen.getByRole('tab', { name: 'Résztvevők' }));

  expect(screen.getByRole('link', { name: 'Alpha' })).toBeVisible();
  expect(window.location.search).toBe('');
});

// The categories of two competitions can share a letter, as an international
// E+ beside the online round's E would; a competition the server no longer has
// keeps its id.
test('the stats have a row per competition, by its name', async () => {
  window.history.replaceState(null, '', '/admin?tab=stats');
  vi.spyOn(repo, 'getAll').mockResolvedValue([
    alpha,
    { ...team('2f9e1c9a-4e5b-4d0f-9a2b-3c4d5e6f7a8b', 'Bravo'), competitionId: 'u4lw7pcca1--20-online-d' },
    { ...team('3a8f2d1b-5c6e-4f7a-8b9c-0d1e2f3a4b5c', 'Charlie'), competitionId: 'zzzzzzzzzz--gone' },
  ]);
  renderAdmin();

  const rows = (await screen.findAllByRole('row')).slice(1).map(row => within(row).getAllByRole('cell')[0]);
  expect(rows.map(cell => cell.textContent)).toEqual(['20 online C', '20 online D', 'zzzzzzzzzz--gone']);
  // Only a competition the server has has a page to open.
  expect(within(rows[0]).getByRole('link', { name: 'Megtekintés: 20 online C' }))
    .toHaveAttribute('href', `/admin/competition/${COMPETITION_C}`);
  expect(within(rows[2]).queryByRole('link')).not.toBeInTheDocument();
});

test('the stats say what the numbers in each triple count', async () => {
  window.history.replaceState(null, '', '/admin?tab=stats');
  vi.spyOn(repo, 'getAll').mockResolvedValue([alpha]);
  renderAdmin();

  expect(await screen.findByText('még nem kezdte el')).toBeVisible();
  expect(screen.getByText('folyamatban')).toBeVisible();
  expect(screen.getByText('befejezte')).toBeVisible();
});

test('the tab named in the URL is the one that opens', async () => {
  window.history.replaceState(null, '', '/admin?tab=stats');
  vi.spyOn(repo, 'getAll').mockResolvedValue([alpha]);
  renderAdmin();

  expect(await screen.findByText('még nem kezdte el')).toBeVisible();
  expect(screen.getByRole('tab', { name: 'Statisztika' })).toHaveAttribute('aria-selected', 'true');
});

test('each tab names the panel it controls, and the panel is labelled by its tab', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([alpha]);
  renderAdmin();

  const tab = await screen.findByRole('tab', { name: 'Résztvevők' });
  const panel = document.getElementById(tab.getAttribute('aria-controls') ?? '');
  expect(panel).toHaveAttribute('role', 'tabpanel');
  expect(panel).toHaveAttribute('aria-labelledby', tab.id);
  expect(panel).toContainElement(screen.getByRole('link', { name: 'Alpha' }));
});

test('a single team\'s page has no tabs, not even while the list loads', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([alpha]);
  vi.spyOn(repo, 'getMatchState').mockResolvedValue(gameState(0, inAnHour()));
  renderAdmin(alpha.teamId);

  expect(screen.queryByRole('tab')).not.toBeInTheDocument();
  expect(await screen.findAllByText('Mutasd')).not.toHaveLength(0);
  expect(screen.queryByRole('tab')).not.toBeInTheDocument();
});

const importAnswer = (overrides: Partial<TeamImportResultDto> = {}): TeamImportResultDto => ({
  successful: 0, existing: 0, updated: 0, failed: 0, export_table: [], logs: { sev: [], value: [] }, ...overrides,
});

const alphaCodes = ['Alpha', COMPETITION_C, 'a@b.com', 'x', 'id-a', '111-2222-333', 'creds-a', '', ''];

/** Picks a file on the import tab and starts the import. */
const importFile = async (name = 'teams.tsv') => {
  fireEvent.click(await screen.findByRole('tab', { name: 'Import/export' }));
  const file = new File(['Név\tVerseny\n'], name);
  fireEvent.change(screen.getByTestId('importTeamsFile'), { target: { files: [file] } });
  fireEvent.click(screen.getByText('Importálás indítása'));
  return file;
};

/** The text of every file the page hands the browser, in order. */
const savedDownloads = (): string[] => {
  const saved: string[] = [];
  vi.spyOn(URL, 'createObjectURL').mockImplementation((blob: Blob | MediaSource) => {
    void (blob as Blob).text().then(text => saved.push(text));
    return 'blob:codes';
  });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
  return saved;
};

test('the import tab uploads the picked file, and saves the join codes when asked', async () => {
  const getAll = vi.spyOn(repo, 'getAll').mockResolvedValue([]);
  const importTeams = vi.spyOn(repo, 'importTeams')
    .mockResolvedValue(importAnswer({ successful: 1, export_table: [alphaCodes] }));
  const saved = savedDownloads();
  renderAdmin();

  const file = await importFile();

  expect(await screen.findByText('1 résztvevő importálva, 0 sor hibás.')).toBeInTheDocument();
  expect(importTeams).toHaveBeenCalledWith(file);
  await waitFor(() => { expect(getAll).toHaveBeenCalledTimes(2); });
  // A file of every team's secrets is not saved unasked.
  expect(saved).toEqual([]);

  fireEvent.click(screen.getByText('Az importáltak belépőkódjainak letöltése'));

  await waitFor(() => { expect(saved).toHaveLength(1); });
  expect(saved[0]).toBe(`Név\tVerseny\tEmail\tEgyéb\tID\tBelépőkód\tCredentials\tIndítás ettől\tIndítás eddig\n${alphaCodes.join('\t')}\n`);
});

// The Verseny column takes a name or an id, so the page lists what to
// write for each competition, to copy.
test('the competitions tab lists the competitions newest first, with what to import them as', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([]);
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  renderAdmin();

  fireEvent.click(await screen.findByRole('tab', { name: 'Versenyek' }));
  const table = await screen.findByTestId('competitionTable');
  const row = (await within(table).findByText('20 online C')).closest('li');
  expect(within(table).getByText('20 online D')).toBeInTheDocument();
  expect([...grids.columns].reverse().find(columns => columns.some(column => column.field === 'importAs'))
    ?.map(column => column.field))
    .toEqual(['open', 'importAs', 'id', 'edition', 'round', 'category', 'label', 'teams', 'storedIn', 'startWindow']);
  if (row === null) throw new Error('no table row');
  expect(within(row).getByRole('link', { name: 'Megtekintés: 20 online C' }))
    .toHaveAttribute('href', `/admin/competition/${COMPETITION_C}`);
  fireEvent.click(within(row).getByRole('button', { name: 'Másolás: 20 online C' }));
  await waitFor(() => { expect(writeText).toHaveBeenCalledWith('20 online C'); });
  expect(await screen.findByText('Vágólapra másolva: 20 online C')).toBeInTheDocument();

  fireEvent.click(within(row).getByRole('button', { name: `Másolás: ${COMPETITION_C}` }));
  await waitFor(() => { expect(writeText).toHaveBeenCalledWith(COMPETITION_C); });
});

test('the import/export tab exports what the database holds as one bundle file', async () => {
  vi.spyOn(repo, 'getCompetitions').mockResolvedValue([
    { id: COMPETITION_C, metadata: { kind: 'competition', edition: 20, round: 'online', category: 'C' }, storedIn: 'code' },
  ]);
  vi.spyOn(repo, 'getAll').mockResolvedValue([]);
  const bundle = { format: 'durer-competitions', version: 1, competitions: {}, problems: { 'nnnnnnnnnn--magaban': { answer: 1 } } };
  const exportCompetitions = vi.spyOn(repo, 'exportCompetitions').mockResolvedValue(bundle);
  const saved = savedDownloads();
  renderAdmin();

  fireEvent.click(await screen.findByRole('tab', { name: 'Import/export' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Versenyek exportálása' }));

  await waitFor(() => { expect(saved).toHaveLength(1); });
  expect(exportCompetitions).toHaveBeenCalledWith();
  expect(JSON.parse(saved[0])).toEqual(bundle);
  expect(vi.mocked(HTMLAnchorElement.prototype.click).mock.contexts[0])
    .toHaveProperty('download', expect.stringMatching(/^durer-competitions-\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d\.json$/));
});

test('the import/export tab downloads a competition\'s results as they stand when asked, and says a match still runs', async () => {
  vi.spyOn(repo, 'getCompetitions').mockResolvedValue([
    { id: COMPETITION_C, metadata: { kind: 'competition', edition: 20, round: 'online', category: 'C' }, storedIn: 'code', byOrganisers: true },
    { id: 'u4lw7pcca1--20-online-d', metadata: { kind: 'competition', edition: 20, round: 'online', category: 'D' }, storedIn: 'code', byOrganisers: true },
    { id: 'tanar0anna--szakkor', metadata: { kind: 'other', label: { hu: 'Szakkör' } }, storedIn: 'database', byOrganisers: false },
  ]);
  const finished = (score: number) => ({ state: 'FINISHED' as const, matchID: 's', startAt: new Date(EARLIER), endAt: new Date(LATER), score });
  const played = { ...alpha, joinCode: '111-2222-333', strategyMatch: finished(6) };
  const running = {
    ...team('id-b', 'Bravo'), joinCode: '222-3333-444',
    relayMatch: { state: 'IN PROGRESS' as const, matchID: 'r', startAt: new Date(EARLIER), endAt: inAnHour() },
  };
  const others = [
    { ...team('id-c', 'Not started'), joinCode: '3' },
    { ...team('id-e', 'Delta'), competitionId: 'u4lw7pcca1--20-online-d', strategyMatch: finished(2) },
    { ...team('id-d', 'Pupil'), competitionId: 'tanar0anna--szakkor', strategyMatch: finished(1) },
  ];
  vi.spyOn(repo, 'getAll').mockResolvedValueOnce([played, ...others]).mockResolvedValue([{ ...played, strategyMatch: finished(9) }, running, ...others]);
  vi.spyOn(repo, 'getMatchState').mockResolvedValue({ G: { points: 3, previousPoints: [3, 0] } } as unknown as MatchStateDto);
  const saved = savedDownloads();
  renderAdmin();

  fireEvent.click(await screen.findByRole('tab', { name: 'Import/export' }));
  const button = await screen.findByRole('button', { name: 'Eredmények letöltése' });
  expect(button).toBeDisabled();
  fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Verseny' }));
  // Not the teacher's.
  expect((await screen.findAllByRole('option')).map(it => it.textContent)).toEqual(['20 online C', '20 online D']);
  fireEvent.click(screen.getByRole('option', { name: '20 online C' }));
  expect(screen.getByText('1 résztvevő')).toBeInTheDocument();
  fireEvent.click(button);

  expect(await screen.findByText('1 játék még fut, a letöltött eredmény nem végleges.')).toBeInTheDocument();
  expect(screen.getByText('2 résztvevő, 1 játék még fut')).toBeInTheDocument();
  await waitFor(() => { expect(saved).toHaveLength(1); });
  expect(saved[0]).toBe([
    'login\tteam\tcompetition\tcategory\tstrategy\trelay\trelay_1\trelay_2',
    '111-2222-333\tAlpha\t20 online C\tC\t9\t-\t\t',
    '222-3333-444\tBravo\t20 online C\tC\t-\t3\t3\t0',
    '',
  ].join('\n'));
  expect(vi.mocked(HTMLAnchorElement.prototype.click).mock.contexts[0])
    .toHaveProperty('download', expect.stringMatching(new RegExp(`^durer-results-\\d{4}-${COMPETITION_C}\\.tsv$`)));
});

// The import's help names the tab with what its Verseny column takes.
test('the import tab links to the competitions tab', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([]);
  renderAdmin();

  fireEvent.click(await screen.findByRole('tab', { name: 'Import/export' }));
  fireEvent.click(screen.getByRole('button', { name: 'Versenyek fül' }));

  expect(screen.getByRole('tab', { name: 'Versenyek' })).toHaveAttribute('aria-selected', 'true');
  expect(window.location.search).toBe('?tab=competitions');
  expect(await screen.findByTestId('competitionTable')).toBeVisible();
  expect(screen.getByText('Résztvevők importálása')).not.toBeVisible();
});

// Every change to a competition goes through its edit page, the window of
// one held in code included.
test('the competitions tab lists each window, and links it to the competition\'s edit page', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([]);
  vi.spyOn(repo, 'getCompetitions').mockResolvedValue([
    { id: COMPETITION_C, metadata: { kind: 'competition', edition: 20, round: 'online', category: 'C' },
      startWindow: { opensAt: '2026-11-20T15:00+01:00' }, configStartWindow: null, storedIn: 'code' },
  ]);
  renderAdmin();

  fireEvent.click(await screen.findByRole('tab', { name: 'Versenyek' }));
  const table = await screen.findByTestId('competitionTable');
  expect(await within(table).findByText(`${windowTimeText('2026-11-20T15:00+01:00')} után (itt megadva)`)).toBeInTheDocument();
  expect(within(table).getByRole('link', { name: 'Indítási ablak módosítása: 20 online C' }))
    .toHaveAttribute('href', `/admin/competition/${COMPETITION_C}/edit`);
});

test('the competitions tab opens a new competition, and shows the other kind only on asking', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([]);
  vi.spyOn(repo, 'getCompetitions').mockResolvedValue([
    { id: COMPETITION_C, metadata: { kind: 'competition', edition: 20, round: 'online', category: 'C' }, storedIn: 'code' },
    { id: 'gyak0rl0as--osz', metadata: { kind: 'other', label: { hu: 'Őszi gyakorló' } }, storedIn: 'database' },
  ]);
  renderAdmin();

  fireEvent.click(await screen.findByRole('tab', { name: 'Versenyek' }));
  expect(screen.getByRole('link', { name: '+ Új verseny' })).toHaveAttribute('href', '/admin/competition/new');
  const table = await screen.findByTestId('competitionTable');
  await within(table).findByText('20 online C');
  const other = { name: 'Megtekintés: gyak0rl0as--osz' };
  expect(within(table).queryByRole('link', other)).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('checkbox', { name: 'Egyéb versenyek mutatása (1)' }));
  expect(await within(table).findByRole('link', other)).toBeInTheDocument();
});

test('the competitions tab lists a teacher\'s competitions only when asked, apart from the organisers\' Egyéb ones', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([]);
  vi.spyOn(repo, 'getCompetitions').mockResolvedValue([
    { id: COMPETITION_C, metadata: { kind: 'competition', edition: 20, round: 'online', category: 'C' }, storedIn: 'code', byOrganisers: true },
    { id: 'gyak0rl0as--osz', metadata: { kind: 'other', label: { hu: 'Őszi gyakorló' } }, storedIn: 'database', byOrganisers: true },
    { id: 'tanar0anna--szakkor', metadata: { kind: 'other', label: { hu: 'Szakkör' } }, storedIn: 'database', byOrganisers: false },
  ]);
  renderAdmin();

  fireEvent.click(await screen.findByRole('tab', { name: 'Versenyek' }));
  const table = await screen.findByTestId('competitionTable');
  await within(table).findByText('20 online C');
  const teachers = { name: 'Megtekintés: tanar0anna--szakkor' };
  fireEvent.click(screen.getByRole('checkbox', { name: 'Egyéb versenyek mutatása (1)' }));
  expect(await within(table).findByRole('link', { name: 'Megtekintés: gyak0rl0as--osz' })).toBeInTheDocument();
  expect(within(table).queryByRole('link', teachers)).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('checkbox', { name: 'Tanárok versenyeinek mutatása (1)' }));
  expect(await within(table).findByRole('link', teachers)).toBeInTheDocument();
});

test('the competitions tab offers no teachers\' checkbox where there is no teacher\'s competition', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([]);
  vi.spyOn(repo, 'getCompetitions').mockResolvedValue([
    { id: COMPETITION_C, metadata: { kind: 'competition', edition: 20, round: 'online', category: 'C' }, storedIn: 'code', byOrganisers: true },
  ]);
  renderAdmin();
  fireEvent.click(await screen.findByRole('tab', { name: 'Versenyek' }));
  await within(await screen.findByTestId('competitionTable')).findByText('20 online C');
  expect(screen.queryByRole('checkbox', { name: /^Tanárok versenyeinek/ })).not.toBeInTheDocument();
});

test('the import tab lists the server\'s errors and warnings', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([]);
  vi.spyOn(repo, 'importTeams').mockResolvedValue(importAnswer({
    failed: 1,
    logs: {
      sev: ['warn', 'error'],
      value: ['Ezeket az oszlopokat nem ismerjük, kimaradnak: School', '2. sor (Bravo): hiányzik a név.'],
    },
  }));
  const saved = savedDownloads();
  renderAdmin();

  await importFile();

  expect(await screen.findByText('2. sor (Bravo): hiányzik a név.')).toBeInTheDocument();
  expect(screen.getByText('Ezeket az oszlopokat nem ismerjük, kimaradnak: School')).toBeInTheDocument();
  // Nothing went in, so there is nothing to save.
  expect(screen.getByText('0 résztvevő importálva, 1 sor hibás.')).toBeInTheDocument();
  expect(saved).toEqual([]);
});

/** Picks a bundle file on the import tab and starts the competition import's dry run. */
const importBundleFile = async (text: string) => {
  fireEvent.click(await screen.findByRole('tab', { name: 'Import/export' }));
  fireEvent.change(screen.getByTestId('importCompetitionsFile'),
    { target: { files: [new File([text], 'csomag.json')] } });
  fireEvent.click(screen.getByRole('button', { name: 'Tovább: ellenőrzés' }));
};

const FULL = 'aqvco71pta--csomag-teljes';
const PROBLEM = 'roow9oo75t--csomag-paros';
const bundle: ReviewedBundle & { competitions: Record<string, Omit<CompetitionConfig, 'id'>> } = {
  format: 'durer-competitions', version: 1,
  competitions: {
    [FULL]: {
      languages: ['hu'], relay: { durationMinutes: 30, problems: [{ problemId: PROBLEM, points: 3 }] },
      metadata: { kind: 'other', label: { hu: 'Csomag: teljes forduló' } },
      startWindow: { opensAt: '2026-11-20T15:00+01:00' },
    },
  },
  problems: { [PROBLEM]: { answer: 50, content: { hu: { problemText: 'Hány páros szám van 1 és 100 között?' } } } },
};
const withoutWindow = { ...bundle.competitions[FULL] };
delete withoutWindow.startWindow;
const dryRun: BundleImportResultDto = {
  written: false, errors: [], warnings: [],
  competitions: [{ id: FULL, status: 'changed' as const, startedTeams: 1,
    before: { ...withoutWindow, id: FULL, advancingPoints: 10 } }],
  problems: [{ id: PROBLEM, status: 'changed' as const, startedTeams: 1,
    before: { id: PROBLEM, answer: 51, content: { hu: { problemText: 'Hány páros szám van 1 és 100 között?' } } } }],
};

test('the competition import reviews a dry run, shows what it overwrites, and writes it on Save', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([]);
  const getCompetitions = vi.spyOn(repo, 'getCompetitions');
  const importCompetitions = vi.spyOn(repo, 'importCompetitions')
    .mockResolvedValueOnce({ ...dryRun, warnings: ['1 résztvevő már elindított meccset'] })
    .mockResolvedValueOnce({ ...dryRun, written: true });
  renderAdmin();

  await importBundleFile(JSON.stringify(bundle));

  const dialog = await screen.findByRole('dialog', { name: 'Versenycsomag ellenőrzése: csomag.json' });
  expect(importCompetitions).toHaveBeenLastCalledWith(bundle, { dryRun: true });
  expect(within(dialog).getByText('0 új, 1 felülírt, 0 változatlan verseny; 0 új, 1 felülírt, 0 változatlan feladat.'))
    .toBeInTheDocument();
  expect(within(dialog).getByText('1 résztvevő már elindított meccset')).toBeInTheDocument();
  const competition = within(dialog).getByRole('region', { name: 'Csomag: teljes forduló' });
  expect(competition).toHaveTextContent('felülírja a szerveren lévőt, 1 résztvevő már elindított meccset');
  expect(competition).toHaveTextContent('nem írja ki · eddig: 10 ponttól');
  const problem = within(dialog).getByRole('region', { name: 'csomag-paros' });
  expect(problem).toHaveTextContent('eddig: 51');
  expect(problem).toHaveTextContent('most: 50');
  expect(problem).not.toHaveTextContent('Szöveg');

  fireEvent.click(within(dialog).getByRole('button', { name: 'Mentés' }));

  expect(await screen.findByText('Mentve: 0 új, 1 felülírt, 0 változatlan verseny; 0 új, 1 felülírt, 0 változatlan feladat.'))
    .toBeInTheDocument();
  expect(importCompetitions).toHaveBeenLastCalledWith(bundle, { dryRun: false });
  await waitFor(() => { expect(screen.queryByRole('dialog')).not.toBeInTheDocument(); });
  await waitFor(() => { expect(getCompetitions).toHaveBeenCalledTimes(2); });
});

test('the competition import\'s review takes a start window for this server, checked again before Save', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([]);
  const importCompetitions = vi.spyOn(repo, 'importCompetitions').mockResolvedValue(dryRun);
  renderAdmin();

  await importBundleFile(JSON.stringify(bundle));
  const dialog = await screen.findByRole('dialog');
  const opens = within(dialog).getByLabelText('Indítás ettől');
  expect(opens).toHaveValue(localInputValue('2026-11-20T15:00+01:00'));

  // The stored copy has none.
  fireEvent.click(within(dialog).getByRole('button', { name: 'A szerveren lévő ablak' }));
  expect(opens).toHaveValue('');
  expect(within(dialog).getByRole('button', { name: 'Mentés' })).toBeDisabled();
  expect(within(dialog).getByText('Az indítási ablak változott: ellenőrizd újra.')).toBeInTheDocument();

  fireEvent.click(within(dialog).getByRole('button', { name: 'Újraellenőrzés' }));

  await waitFor(() => { expect(within(dialog).getByRole('button', { name: 'Mentés' })).toBeEnabled(); });
  expect(importCompetitions).toHaveBeenLastCalledWith(
    { ...bundle, competitions: { [FULL]: withoutWindow } }, { dryRun: true });
});

test('the competition import\'s review blocks Save while the dry run has errors', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([]);
  vi.spyOn(repo, 'importCompetitions').mockResolvedValue({
    ...dryRun, errors: [`feladat ${PROBLEM}: nem maradna szövege a verseny nyelvén (angol): mas`],
  });
  renderAdmin();

  await importBundleFile(JSON.stringify(bundle));

  const dialog = await screen.findByRole('dialog');
  expect(within(dialog).getByText(`feladat ${PROBLEM}: nem maradna szövege a verseny nyelvén (angol): mas`))
    .toBeInTheDocument();
  expect(within(dialog).getByRole('button', { name: 'Mentés' })).toBeDisabled();
  fireEvent.click(within(dialog).getByRole('button', { name: 'Mégse' }));
  await waitFor(() => { expect(screen.queryByRole('dialog')).not.toBeInTheDocument(); });
});

test('the competition import lists why a bundle it cannot review is refused', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([]);
  vi.spyOn(repo, 'importCompetitions').mockResolvedValue({
    written: false, competitions: [], problems: [], warnings: [],
    errors: ['feladat k5g58wuf6h--minta-korongok: ez az azonosító a kódban már egy feladaté'],
  });
  renderAdmin();

  await importBundleFile('{}');

  expect(await screen.findByText('feladat k5g58wuf6h--minta-korongok: ez az azonosító a kódban már egy feladaté'))
    .toBeInTheDocument();
  expect(screen.getByText('Semmi sem került be.')).toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('the competition import says a file is not JSON without sending it', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([]);
  const importCompetitions = vi.spyOn(repo, 'importCompetitions');
  renderAdmin();

  await importBundleFile('{ nem json');

  expect(await screen.findByText('A fájl nem érvényes JSON: csomag.json')).toBeInTheDocument();
  expect(importCompetitions).not.toHaveBeenCalled();
});

// Re-running a grown registration list is how late teams are added, so a file
// whose every team is already there is the ordinary answer, not a failure.
test('the import tab calls a file of teams already there no failure', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([]);
  vi.spyOn(repo, 'importTeams').mockResolvedValue(importAnswer({
    existing: 2,
    logs: { sev: ['warn'], value: ['2 résztvevő már szerepelt, változatlanul hagytuk: Alpha, Bravo.'] },
  }));
  renderAdmin();

  await importFile();

  expect(await screen.findByText('Nem került be új résztvevő: mind a(z) 2 már szerepelt.')).toBeInTheDocument();
  expect(screen.getByText('0 résztvevő importálva, 2 már szerepelt, 0 sor hibás.')).toBeInTheDocument();
  expect(screen.queryByText('Egy résztvevő sem került be.')).not.toBeInTheDocument();
});

test('a second import keeps the codes of the first', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([]);
  const bravoCodes = ['Bravo', 'u4lw7pcca1--20-online-d', 'b@b.com', 'y', 'id-b', '444-5555-666', 'creds-b'];
  vi.spyOn(repo, 'importTeams')
    .mockResolvedValueOnce(importAnswer({ successful: 1, export_table: [alphaCodes] }))
    .mockResolvedValueOnce(importAnswer({ successful: 1, export_table: [bravoCodes] }));
  const saved = savedDownloads();
  renderAdmin();

  await importFile();
  expect(await screen.findByText('Az importáltak belépőkódjainak letöltése')).toBeInTheDocument();
  await importFile();
  expect(await screen.findByText('1 résztvevő importálva, 0 sor hibás.')).toBeInTheDocument();
  await waitFor(() => { expect(screen.getByText('Importálás indítása')).toBeDisabled(); });
  fireEvent.click(screen.getByText('Az importáltak belépőkódjainak letöltése'));
  await waitFor(() => { expect(saved).toHaveLength(1); });

  expect(saved[0]).toContain('111-2222-333');
  expect(saved[0]).toContain('444-5555-666');
});

test('the import tab says why the server refused the file', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([]);
  vi.spyOn(repo, 'importTeams').mockRejectedValue(new I18nError('error.importEmptyFile'));
  renderAdmin();

  await importFile('teams.csv');

  expect(await screen.findByText('error.importEmptyFile')).toBeInTheDocument();
});

test('a reset asks first, names the team, and does nothing when cancelled', async () => {
  vi.spyOn(repo, 'getMatchState').mockResolvedValue(gameState(7, LATER));
  const reset = vi.spyOn(repo, 'resetRelay').mockResolvedValue(alpha);
  openTeamWithRelay({ state: 'FINISHED', matchID: 'relay-match', startAt: new Date(EARLIER), endAt: new Date(LATER), score: 7 });

  fireEvent.click(await screen.findByRole('button', { name: 'Váltó reset' }));
  let confirm = await screen.findByRole('dialog', { name: 'Váltó alaphelyzetbe állítása' });
  expect(within(confirm).getByText('Alpha')).toBeInTheDocument();
  expect(within(confirm).getByText('Végzett')).toBeInTheDocument();
  fireEvent.click(within(confirm).getByRole('button', { name: 'Mégse' }));
  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Váltó alaphelyzetbe állítása' })).not.toBeInTheDocument());
  expect(reset).not.toHaveBeenCalled();

  fireEvent.click(await screen.findByRole('button', { name: 'Váltó reset' }));
  confirm = await screen.findByRole('dialog', { name: 'Váltó alaphelyzetbe állítása' });
  expect(confirm).toHaveAccessibleDescription(/^A váltó NOT STARTED állapotba kerül/);
  const button = within(confirm).getByRole('button', { name: 'Váltó reset' });
  // The other match's word does not unlock it; the right one, without accents, does.
  fireEvent.change(within(confirm).getByLabelText('Írd be: váltó'), { target: { value: 'stratégia' } });
  expect(button).toBeDisabled();
  fireEvent.change(within(confirm).getByLabelText('Írd be: váltó'), { target: { value: ' Valto ' } });
  fireEvent.click(button);
  await waitFor(() => expect(reset).toHaveBeenCalledWith(alpha.teamId));
});

// The codes can be mailed out at any time, not only from the import that made
// them. Email and notes are optional, and null on an older database.
test('the list points to the export, which downloads every team with its join code', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([
    { ...alpha, email: 'a@b.com', joinCode: '111-2222-333', other: 'Radnóti\tBudapest' } as TeamModelDto,
    { ...team('2f9e1c9a-4e5b-4d0f-9a2b-3c4d5e6f7a8b', 'Bare'), email: null, joinCode: '444-5555-666', other: null } as unknown as TeamModelDto,
  ]);
  const saved = savedDownloads();
  renderAdmin();

  fireEvent.click(await screen.findByText('Belépőkódokkal: Import/export fül'));

  expect(screen.getByRole('tab', { name: 'Import/export' })).toHaveAttribute('aria-selected', 'true');
  expect(window.location.search).toBe('?tab=import-export');
  fireEvent.click(screen.getByText('Mind a(z) 2 résztvevő letöltése belépőkódokkal'));

  await waitFor(() => { expect(saved).toHaveLength(1); });
  expect(saved[0]).toBe([
    'Név\tVerseny\tEmail\tEgyéb\tID\tBelépőkód\tCredentials\tIndítás ettől\tIndítás eddig',
    // A tab in a cell would shift every column after it.
    `Alpha\t${COMPETITION_C}\ta@b.com\tRadnóti Budapest\t${alpha.teamId}\t111-2222-333\tcredentials\t\t`,
    `Bare\t${COMPETITION_C}\t\t\t2f9e1c9a-4e5b-4d0f-9a2b-3c4d5e6f7a8b\t444-5555-666\tcredentials\t\t`,
  ].join('\n') + '\n');
});

// The ID is the team's GUID, and the GUID is its session cookie's value: a
// file holding it can log a team in. The CSV is meant to be shareable.
test('a team\'s name in the list opens its own page in a new tab', async () => {
  vi.spyOn(repo, 'getAll').mockResolvedValue([alpha]);
  renderAdmin();

  const link = await screen.findByRole('link', { name: 'Alpha' });

  expect(link).toHaveAttribute('href', `/admin/${alpha.teamId}`);
  expect(link).toHaveAttribute('target', '_blank');
});

test('the team list\'s CSV holds no login secret', async () => {
  grids.columns = [];
  vi.spyOn(repo, 'getAll').mockResolvedValue([alpha]);
  renderAdmin();
  await screen.findByRole('link', { name: 'Alpha' });

  // The team list's grid, not the competitions tab's table.
  const teamGrid = [...grids.columns].reverse().find(columns => columns.some(column => column.field === 'teamName'));
  const exported = (teamGrid ?? []).filter(column => column.disableExport !== true).map(column => column.field);

  expect(exported).not.toHaveLength(0);
  for (const secret of ['id', 'teamId', 'joinCode', 'credentials', 'email']) {
    expect(exported).not.toContain(secret);
  }
});

describe('the Tanárok tab (#573)', () => {
  const anna = { id: '0b8e7c1a-1d2e-4f3a-9b4c-5d6e7f8a9b0c', name: 'Kiss Anna', revoked: false,
    lastUsedOn: null, createdAt: '2026-12-01T10:00:00.000Z' };

  test('is not there on a server without teacher accounts', async () => {
    vi.spyOn(repo, 'getAll').mockResolvedValue([alpha]);
    window.history.replaceState(null, '', '/admin?tab=teachers');
    renderAdmin();
    expect(await screen.findByRole('tab', { name: 'Résztvevők' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByRole('tab', { name: 'Tanárok' })).not.toBeInTheDocument();
  });

  test('issues a teacher, showing their link this once', async () => {
    vi.spyOn(repo, 'getAll').mockResolvedValue([alpha]);
    vi.spyOn(repo, 'getTeachers').mockResolvedValue([]);
    const issue = vi.spyOn(repo, 'issueTeacher').mockResolvedValue({ teacher: anna, token: 'titkos' });
    renderAdmin();
    fireEvent.click(await screen.findByRole('tab', { name: 'Tanárok' }));
    const tab = screen.getByTestId('teachersTab');
    expect(within(tab).getByText('Még nincs tanár.')).toBeVisible();
    fireEvent.change(within(tab).getByRole('textbox', { name: 'Név' }), { target: { value: ' Kiss Anna ' } });
    fireEvent.click(within(tab).getByRole('button', { name: 'Tanár hozzáadása' }));

    const dialog = await screen.findByRole('dialog', { name: 'Kiss Anna linkje' });
    expect(issue).toHaveBeenCalledWith({ name: 'Kiss Anna' });
    expect(within(tab).queryByRole('textbox', { name: /E-mail/ })).not.toBeInTheDocument();
    expect(within(dialog).getByRole('textbox', { name: 'Link' })).toHaveValue(`${window.location.origin}/tanar#titkos`);

    // Shown this once, so only Kész closes it: not Escape, not a click beside it.
    fireEvent.keyDown(dialog, { key: 'Escape' });
    fireEvent.click(document.querySelector('.MuiBackdrop-root') as HTMLElement);
    expect(screen.getByRole('dialog', { name: 'Kiss Anna linkje' })).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Kész' }));
    await waitFor(() => { expect(screen.queryByRole('dialog', { name: 'Kiss Anna linkje' })).not.toBeInTheDocument(); });
  });

  test('says when each teacher last came, or that they never did', async () => {
    vi.spyOn(repo, 'getAll').mockResolvedValue([alpha]);
    vi.spyOn(repo, 'getTeachers').mockResolvedValue([anna,
      { ...anna, id: '1b8e7c1a-1d2e-4f3a-9b4c-5d6e7f8a9b0c', name: 'Nagy Bence', lastUsedOn: '2026-12-20' }]);
    window.history.replaceState(null, '', '/admin?tab=teachers');
    renderAdmin();
    const table = await screen.findByRole('table', { name: 'Tanárok' });
    expect(within(table).getByRole('columnheader', { name: 'Tanár utoljára itt járt' })).toBeInTheDocument();
    expect(within(table).getByRole('row', { name: /Kiss Anna/ })).toHaveTextContent('még nem lépett be');
    expect(within(table).getByRole('row', { name: /Nagy Bence/ })).toHaveTextContent('2026. 12. 20.');
  });

  test('rotates and revokes a teacher only once confirmed', async () => {
    vi.spyOn(repo, 'getAll').mockResolvedValue([alpha]);
    vi.spyOn(repo, 'getTeachers').mockResolvedValue([anna]);
    const rotate = vi.spyOn(repo, 'rotateTeacher').mockResolvedValue({ teacher: anna, token: 'uj' });
    const revoke = vi.spyOn(repo, 'revokeTeacher').mockResolvedValue({ ...anna, revoked: true });
    window.history.replaceState(null, '', '/admin?tab=teachers');
    renderAdmin();
    const row = (await screen.findByRole('cell', { name: 'Kiss Anna' })).closest('tr') as HTMLElement;

    fireEvent.click(within(row).getByRole('button', { name: 'Új link' }));
    expect(rotate).not.toHaveBeenCalled();
    fireEvent.click(within(await screen.findByRole('dialog', { name: 'Új link a tanárnak' })).getByRole('button', { name: 'Új link' }));
    expect(await screen.findByRole('dialog', { name: 'Kiss Anna linkje' })).toBeInTheDocument();
    expect(rotate).toHaveBeenCalledWith(anna.id);
    fireEvent.click(screen.getByRole('button', { name: 'Kész' }));

    // Once the link's dialog has closed, and the page is no longer hidden behind it.
    fireEvent.click(await within(row).findByRole('button', { name: 'Visszavonás' }));
    const confirm = await screen.findByRole('dialog', { name: 'A tanár hozzáférésének visszavonása' });
    fireEvent.click(within(confirm).getByRole('button', { name: 'Visszavonás' }));
    await waitFor(() => { expect(revoke).toHaveBeenCalledWith(anna.id); });
  });
});
