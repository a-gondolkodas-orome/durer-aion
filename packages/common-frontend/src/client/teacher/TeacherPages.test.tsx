// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
// `toBeInTheDocument` and friends.
import '@testing-library/jest-dom';
import { SWRConfig } from 'swr';
import { ThemeProvider } from '@mui/material/styles';
import type { CompetitionConfig, Problem } from 'schemas';
import type { TeacherClientRepository } from '../api-repository-interface';
import { TeacherRepoProvider } from '../client-repo-context';
import type { AdminCompetitionDto, AdminProblemDto, CompetitionWriteResultDto, ProblemWriteResultDto, TeamImportResultDto, TeamModelDto } from '../dto/TeamStateDto';
import { Layout } from '../components/Layout';
import { HeaderAccountProvider, useHeaderAccount } from '../components/header-account';
import { I18nError } from '../utils/i18n-error';
import { TeacherPages, type TeacherPath } from './TeacherPages';

// The grid measures its container and jsdom lays nothing out, so it is a
// table of what it was handed: a header per column, a cell per field, and
// its toolbar. `exported` is a column's header as the CSV would hold it.
vi.mock('@mui/x-data-grid', () => {
  interface Column { field: string, headerName?: string, disableExport?: boolean }
  return {
    DataGrid: (props: {
      'aria-label'?: string, rows: Record<string, unknown>[], columns: Column[],
      slots?: { toolbar?: React.ComponentType<object> },
    }) => (<>
      {props.slots?.toolbar && <props.slots.toolbar/>}
      <table aria-label={props['aria-label']}>
        <thead><tr>{props.columns.map(column => (
          <th key={column.field} data-exported={column.disableExport !== true}>{column.headerName}</th>
        ))}</tr></thead>
        <tbody>{props.rows.map(row => (
          <tr key={String(row.id)}>{props.columns.map(column => (
            <td key={column.field}>{row[column.field] == null ? '' : String(row[column.field])}</td>
          ))}</tr>
        ))}</tbody>
      </table>
    </>),
    ExportCsv: (props: { children: React.ReactNode }) => <button type="button">{props.children}</button>,
    Toolbar: (props: { children: React.ReactNode }) => <div>{props.children}</div>,
  };
});

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  Trans: () => null,
}));

const ID = 'tq1wniz55w--szakkor';
const metadata = { kind: 'other', label: { hu: 'Szakkör' } } as const;
const SAJAT = 'aaaaaaaaaa--sajat';
const SZERVEZOI = 'bbbbbbbbbb--szervezoi';
const COPY = 'cccccccccc--szervezoi';
const ORGANISERS_ID = 'dddddddddd--19-online-c';
const problem = (id: string, problemText: string): Problem => ({ id, answer: 5, content: { hu: { problemText } } });
const config: CompetitionConfig = {
  id: ID, languages: ['hu'], metadata, relay: { durationMinutes: 30, problems: [{ problemId: SAJAT, points: 3 }] },
};
const competition: AdminCompetitionDto = {
  id: ID, metadata, storedIn: 'database', startWindow: null, configStartWindow: null, competition: config,
  relayProblems: [{ problem: problem(SAJAT, 'Saját kérdés?'), points: 3, storedIn: 'database', uses: [] }],
  strategyGameIds: [], startedTeams: 0,
};
const team = (teamName: string, joinCode: string, relayMatch: TeamModelDto['relayMatch']): TeamModelDto => ({
  teamId: `id-${joinCode}`, teamName, joinCode, competitionId: ID, credentials: '', pageState: 'HOME',
  relayMatch, strategyMatch: { state: 'NOT STARTED' },
});
const imported: TeamImportResultDto = {
  successful: 1, existing: 0, updated: 0, failed: 1,
  export_table: [['Gauss', ID, '', '', 'id-k2', 'kod-2', '', '', '']],
  logs: { sev: ['error'], value: ['2. sor: hiányzik a név (Teamname).'] },
};
const clean: CompetitionWriteResultDto = { written: false, errors: [], warnings: [], startedTeams: 0 };

class FakeTeacherRepository implements TeacherClientRepository {
  getTeacher = vi.fn(() => Promise.resolve<{ id: string, name: string } | null>({ id: 't1', name: 'Kiss Anna' }));
  login = vi.fn((_token: string) => Promise.resolve({ id: 't1', name: 'Kiss Anna' }));
  logout = vi.fn(() => Promise.resolve());
  ownProblem = vi.fn((_copyOf: string) => Promise.resolve({ problem: problem(COPY, 'Szervezői kérdés?'), created: true, errors: [] }));
  getCompetitions = vi.fn(() => Promise.resolve([
    { id: ID, metadata, startWindow: null, configStartWindow: null, storedIn: 'database' as const },
  ]));
  getPickerCompetitions = vi.fn(() => Promise.resolve([
    { id: ID, metadata, startWindow: null, configStartWindow: null, storedIn: 'database' as const, byOrganisers: false },
    { id: ORGANISERS_ID, metadata: { kind: 'competition' as const, edition: 19, round: 'online' as const, category: 'C' },
      startWindow: null, configStartWindow: null, storedIn: 'code' as const, byOrganisers: true },
  ]));
  getCompetition = vi.fn((_id: string) => Promise.resolve(competition));
  saveCompetition = vi.fn((_change: unknown, { dryRun }: { dryRun: boolean }) =>
    Promise.resolve(dryRun ? clean : { ...clean, written: true }));
  createCompetition = vi.fn(() => Promise.resolve(clean));
  getStrategyGameIds = vi.fn(() => Promise.resolve([]));
  searchProblems = vi.fn((_query: { owner?: string }) => Promise.resolve({ truncated: false, problems: [
    { problem: problem(SAJAT, 'Saját kérdés?'), storedIn: 'database' as const, uses: [], owner: 'own' as const },
    { problem: problem(SZERVEZOI, 'Szervezői kérdés?'), storedIn: 'code' as const, uses: [], owner: 'organisers' as const },
  ] }));
  getProblem = vi.fn((_id: string): Promise<AdminProblemDto> => Promise.reject(new Error('unused')));
  createProblem = vi.fn((_problem: Problem, { dryRun }: { dryRun: boolean }) =>
    Promise.resolve<ProblemWriteResultDto>({ written: !dryRun, errors: [], warnings: [], startedTeams: 0, uses: [] }));
  saveProblem = vi.fn(() => Promise.reject(new Error('unused')));
  deleteCompetition = vi.fn(() => Promise.reject(new Error('unused')));
  deleteProblem = vi.fn(() => Promise.reject(new Error('unused')));
  getImageUploadSettings = vi.fn(() => Promise.resolve({ enabled: false }));
  uploadImage = vi.fn((_file: File) => Promise.reject<string>(new Error('unused')));
  getTeams = vi.fn(() => Promise.resolve<TeamModelDto[]>([
    team('Euler', 'kod-1', { state: 'FINISHED', startAt: new Date(), endAt: new Date(), matchID: 'm1', score: 12,
      relayResults: [{ maxPoints: 3, points: 3, trySeconds: [40] }, { maxPoints: 9, points: 9, trySeconds: [80, 60] }] }),
    team('Fermat', 'kod-3', { state: 'IN PROGRESS', startAt: new Date(), endAt: new Date(), matchID: 'm2' }),
  ]));
  importTeams = vi.fn((_file: File) => Promise.resolve(imported));
  getPracticeLink = vi.fn((_id: string) => Promise.resolve<{ token: string | null }>({ token: null }));
  turnPracticeOn = vi.fn((_id: string) => Promise.resolve({ token: 'gyakorlo-token' }));
  turnPracticeOff = vi.fn((_id: string) => Promise.resolve({ token: null }));
}

/** jsdom's `File` has no `text()`. */
const readFile = (file: File) => new Promise((resolve) => {
  const reader = new FileReader();
  reader.onload = () => { resolve(reader.result); };
  reader.readAsText(file);
});

let repo: FakeTeacherRepository;
const assign = vi.fn();

beforeEach(() => {
  repo = new FakeTeacherRepository();
  window.history.replaceState(null, '', '/tanar');
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  assign.mockReset();
});

const outerTheme = { palette: { primary: { main: '#11009E', contrastText: '#fff' } } };

/** The account the page offers the header, which `Main` renders. */
function AccountProbe() {
  const account = useHeaderAccount();
  return account && <button type="button" onClick={() => { void account.logout(); }}>Fiók: {account.name}</button>;
}

const renderPage = (path: TeacherPath = {}) => render(
  <ThemeProvider theme={outerTheme}><TeacherRepoProvider value={repo}>
    <SWRConfig value={{ provider: () => new Map() }}>
      <Layout><HeaderAccountProvider>
        <AccountProbe/>
        <TeacherPages {...path}/>
      </HeaderAccountProvider></Layout>
    </SWRConfig>
  </TeacherRepoProvider></ThemeProvider>,
);

test('logs in with the link\'s token, takes it off the address, and lists the teacher\'s competitions', async () => {
  window.history.replaceState(null, '', '/tanar#titkos-token');
  renderPage();
  const table = await screen.findByRole('table', { name: 'Feladatsoraim' });
  expect(repo.login).toHaveBeenCalledWith('titkos-token');
  expect(repo.getTeacher).not.toHaveBeenCalled();
  expect(window.location.hash).toBe('');
  expect(window.location.pathname).toBe('/tanar');
  expect(screen.getByRole('button', { name: 'Fiók: Kiss Anna' })).toBeInTheDocument();
  expect(within(table).getByRole('link', { name: 'Szakkör' })).toHaveAttribute('href', `/tanar/competition/${ID}`);
  expect(within(table).getByRole('link', { name: 'Megtekintés: Szakkör' })).toHaveAttribute('href', `/tanar/competition/${ID}`);
  expect(screen.getByRole('link', { name: '+ Új feladatsor' })).toHaveAttribute('href', '/tanar/competition/new');
});

test('opens with the session where the address has no token', async () => {
  renderPage();
  await screen.findByRole('table', { name: 'Feladatsoraim' });
  expect(repo.getTeacher).toHaveBeenCalled();
  expect(repo.login).not.toHaveBeenCalled();
});

test('says the page needs the organisers\' link, with no session and no token', async () => {
  repo.getTeacher.mockResolvedValue(null);
  renderPage();
  expect(await screen.findByRole('status')).toHaveTextContent(/szervezőktől kapott linkkel nyílik meg/);
  expect(repo.getCompetitions).not.toHaveBeenCalled();
});

test('says a link no teacher has is not valid', async () => {
  window.history.replaceState(null, '', '/tanar#regi-token');
  repo.login.mockRejectedValue(new I18nError('error.unexpected', { code: 'UNKNOWN_TEACHER_LINK' }));
  renderPage();
  expect(await screen.findByRole('status')).toHaveTextContent(/^Ez a link nem érvényes/);
});

test('links the competition\'s page within /tanar, without the organisers\' rows', async () => {
  renderPage({ competitionId: ID });
  await screen.findByRole('heading', { name: 'Szakkör' });
  expect(screen.getByRole('link', { name: 'Feladatsorok' })).toHaveAttribute('href', '/tanar');
  expect(screen.getByRole('link', { name: 'Szerkesztés' })).toHaveAttribute('href', `/tanar/competition/${ID}/edit`);
  // In the relay's table and on the problem's preview.
  for (const link of screen.getAllByRole('link', { name: 'Szerkesztés: sajat' })) expect(link)
    .toHaveAttribute('href', `/tanar/problem/${SAJAT}?competition=${ID}`);
  // The headings say what a teacher sets, and the id is there for the file import.
  expect(screen.queryByRole('table', { name: 'Beállítások' })).not.toBeInTheDocument();
  expect(screen.queryByRole('columnheader', { name: 'Nyelvek' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: `Másolás: ${ID}` })).toBeInTheDocument();
});

test('turns practice on once warned where the set has participants, shows its link, and turns it off', async () => {
  renderPage({ competitionId: ID });
  fireEvent.click(await screen.findByRole('button', { name: 'Gyakorlás bekapcsolása' }));
  expect(repo.turnPracticeOn).not.toHaveBeenCalled();
  expect(screen.getByRole('dialog')).toHaveTextContent(/csak a verseny után kapcsold be/);
  fireEvent.click(screen.getByRole('button', { name: 'Bekapcsolás' }));
  const url = `${window.location.origin}/gyakorlo/gyakorlo-token`;
  expect(await screen.findByRole('link', { name: url })).toHaveAttribute('href', url);
  expect(repo.turnPracticeOn).toHaveBeenCalledExactlyOnceWith(ID);

  await waitFor(() => { expect(screen.queryByRole('dialog')).not.toBeInTheDocument(); });
  fireEvent.click(screen.getByRole('button', { name: 'Gyakorlás kikapcsolása' }));
  fireEvent.click(screen.getByRole('button', { name: 'Kikapcsolás' }));
  expect(await screen.findByRole('button', { name: 'Gyakorlás bekapcsolása' })).toBeInTheDocument();
  expect(repo.turnPracticeOff).toHaveBeenCalledExactlyOnceWith(ID);
  expect(screen.queryByRole('link', { name: url })).not.toBeInTheDocument();
});

test('turns practice on at once where the set has no participants', async () => {
  repo.getTeams.mockResolvedValue([]);
  renderPage({ competitionId: ID });
  const turnOn = await screen.findByRole('button', { name: 'Gyakorlás bekapcsolása' });
  await waitFor(() => { expect(repo.getTeams).toHaveBeenCalled(); });
  await act(async () => { await Promise.resolve(); });
  fireEvent.click(turnOn);
  expect(await screen.findByRole('link', { name: `${window.location.origin}/gyakorlo/gyakorlo-token` })).toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  // The competition beside it says what the link gives away.
  expect(screen.getByRole('note')).toHaveTextContent(/^A gyakorlás be van kapcsolva/);
});

test('adds the participants typed to the set, then lists them with their codes', async () => {
  repo.getTeams.mockResolvedValue([]);
  repo.importTeams.mockResolvedValue({ ...imported, successful: 2, failed: 0, logs: { sev: [], value: [] } });
  renderPage({ competitionId: ID });
  const names = await screen.findByRole('textbox', { name: 'A résztvevők neve, soronként egy' });
  const add = screen.getByRole('button', { name: 'Résztvevők hozzáadása' });
  expect(add).toBeDisabled();
  fireEvent.change(names, { target: { value: 'Euler\nGauss\nEuler' } });
  expect(screen.getByText(/^Többször szerepel: Euler\./)).toBeInTheDocument();
  expect(add).toBeDisabled();

  fireEvent.change(names, { target: { value: ' Euler \n\nGauss\tCarl\n' } });
  repo.getTeams.mockResolvedValue([
    team('Euler', 'kod-1', { state: 'NOT STARTED' }),
    { ...team('Másé', 'kod-9', { state: 'NOT STARTED' }), competitionId: 'masik--sor' },
  ]);
  fireEvent.click(add);
  const table = await screen.findByRole('table', { name: 'Résztvevők' });
  expect(within(table).getByText('kod-1')).toBeInTheDocument();
  // Another set's participant.
  expect(within(table).queryByText('Másé')).not.toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent(/^2 résztvevő hozzáadva\.$/);
  expect(names).toHaveValue('');
  const [file] = repo.importTeams.mock.calls[0];
  expect(await readFile(file)).toBe(`Teamname\tCompetition\nEuler\t${ID}\nGauss Carl\t${ID}\n`);
});

test('keeps the names typed where one was refused, saying why', async () => {
  repo.getTeams.mockResolvedValue([]);
  renderPage({ competitionId: ID });
  const names = await screen.findByRole('textbox', { name: 'A résztvevők neve, soronként egy' });
  fireEvent.change(names, { target: { value: 'Euler\nGauss' } });
  fireEvent.click(screen.getByRole('button', { name: 'Résztvevők hozzáadása' }));
  expect(await screen.findByText('2. sor: hiányzik a név (Teamname).')).toBeInTheDocument();
  expect(names).toHaveValue('Euler\nGauss');
});

test('explains the pages, open until the teacher has a set', async () => {
  const view = renderPage();
  await screen.findByRole('table', { name: 'Feladatsoraim' });
  expect(screen.getByText('Hogyan működik?').closest('details')).not.toHaveAttribute('open');
  view.unmount();
  repo.getCompetitions.mockResolvedValue([]);
  renderPage();
  expect((await screen.findByText('Hogyan működik?')).closest('details')).toHaveAttribute('open');
});

test('lists and searches the teacher\'s own problems on their tab', async () => {
  repo.searchProblems.mockResolvedValue({ truncated: true, problems: [
    { problem: problem(SAJAT, 'Saját kérdés?'), storedIn: 'database', uses: [
      { competitionId: ID, metadata, position: 1, points: 3 }, { competitionId: ID, metadata, position: 2, points: 3 },
    ], owner: 'own' },
  ] } as never);
  renderPage();
  fireEvent.click(await screen.findByRole('tab', { name: 'Feladataim' }));
  expect(window.location.search).toBe('?tab=problems');
  const table = await screen.findByRole('table', { name: 'Feladataim' });
  expect(screen.getByRole('link', { name: '+ Új feladat' })).toHaveAttribute('href', '/tanar/problem/new');
  expect(repo.searchProblems).toHaveBeenLastCalledWith({ q: '', owner: 'own' });
  expect(within(table).getByRole('link', { name: 'sajat' })).toHaveAttribute('href', `/tanar/problem/${SAJAT}`);
  expect(within(table).getAllByRole('link', { name: 'Szakkör' })).toHaveLength(1);
  expect(screen.getByText(/^Csak az első 1 feladat látszik/)).toBeInTheDocument();
  fireEvent.change(screen.getByRole('textbox', { name: 'Keresés név vagy szöveg szerint' }), { target: { value: 'kör' } });
  await waitFor(() => { expect(repo.searchProblems).toHaveBeenLastCalledWith({ q: 'kör', owner: 'own' }); });
});

test('names a new problem of a set by any text', async () => {
  renderPage({ competitionId: ID, edit: true });
  await screen.findByRole('heading', { name: 'Szakkör' });
  fireEvent.click(screen.getByRole('button', { name: '+ Új feladat' }));
  fireEvent.click(screen.getByRole('button', { name: 'Tovább: ellenőrzés' }));
  expect(await screen.findByText('Adj nevet a feladatnak.')).toBeInTheDocument();
  fireEvent.change(screen.getByRole('textbox', { name: 'A feladat rövid neve' }), { target: { value: 'Háromszög területe' } });
  expect(screen.getByText(/A listákban így szerepel: haromszog-terulete$/)).toBeInTheDocument();
  fireEvent.change(screen.getByRole('textbox', { name: 'Válasz' }), { target: { value: '6' } });
  fireEvent.click(screen.getByRole('button', { name: 'Tovább: ellenőrzés' }));
  await waitFor(() => { expect(repo.saveCompetition).toHaveBeenCalled(); });
  const [change] = repo.saveCompetition.mock.calls[0] ?? [];
  expect((change as { problems: Problem[] }).problems.map(({ id }) => id)).toEqual([expect.stringMatching(/--haromszog-terulete$/)]);
  expect(await screen.findByText('haromszog-terulete')).toBeInTheDocument();
});

const fillNewProblem = async () => {
  fireEvent.change(await screen.findByRole('textbox', { name: 'A feladat rövid neve' }), { target: { value: 'Két kör' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Válasz' }), { target: { value: '6' } });
  fireEvent.change(screen.getByRole('textbox', { name: /^Szöveg/ }), { target: { value: 'Mennyi?' } });
};

test('writes a problem in no set yet, asking for what it lacks', async () => {
  vi.stubGlobal('location', { ...window.location, assign });
  renderPage({ newProblem: true });
  fireEvent.click(await screen.findByRole('button', { name: 'Mentés' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Írd meg a feladat szövegét.');
  expect(screen.getByText('Adj nevet a feladatnak.')).toBeInTheDocument();
  expect(repo.createProblem).not.toHaveBeenCalled();
  await fillNewProblem();
  fireEvent.click(screen.getByRole('button', { name: 'Mentés' }));
  await waitFor(() => { expect(assign).toHaveBeenCalledWith('/tanar?tab=problems&saved=1'); });
  expect(repo.createProblem).toHaveBeenLastCalledWith(
    { id: expect.stringMatching(/^[a-z0-9]+--ket-kor$/), answer: 6, content: { hu: { problemText: 'Mennyi?' } } }, { dryRun: false });
});

test('shows what the server says of a new problem before saving it', async () => {
  vi.stubGlobal('location', { ...window.location, assign });
  const said = { written: false, errors: [], warnings: [], startedTeams: 0, uses: [] };
  renderPage({ newProblem: true });
  await fillNewProblem();
  repo.createProblem.mockResolvedValueOnce({ ...said, errors: ['Legfeljebb 5000 feladatod lehet.'] });
  fireEvent.click(screen.getByRole('button', { name: 'Mentés' }));
  expect(await screen.findByText('Legfeljebb 5000 feladatod lehet.')).toBeInTheDocument();
  await waitFor(() => { expect(screen.getByRole('button', { name: 'Mentés' })).toBeEnabled(); });
  repo.createProblem.mockResolvedValueOnce({ ...said, warnings: ['A kép címe szokatlan.'] });
  fireEvent.click(screen.getByRole('button', { name: 'Mentés' }));
  expect(await screen.findByText('A kép címe szokatlan.')).toBeInTheDocument();
  expect(repo.createProblem).not.toHaveBeenCalledWith(expect.anything(), { dryRun: false });
  await waitFor(() => { expect(screen.getByRole('button', { name: 'Mentés így is' })).toBeEnabled(); });
  fireEvent.click(screen.getByRole('button', { name: 'Mentés így is' }));
  await waitFor(() => { expect(assign).toHaveBeenCalled(); });
  expect(repo.createProblem).toHaveBeenLastCalledWith(expect.anything(), { dryRun: false });
});

test('locks a new problem\'s fields while it is being saved', async () => {
  vi.stubGlobal('location', { ...window.location, assign });
  renderPage({ newProblem: true });
  await fillNewProblem();
  let answer: (report: ProblemWriteResultDto) => void = () => undefined;
  repo.createProblem.mockImplementationOnce(() => new Promise((resolve) => { answer = resolve; }));
  fireEvent.click(screen.getByRole('button', { name: 'Mentés' }));
  const fields = () => ['A feladat rövid neve', 'Válasz', /^Szöveg/].map(name => screen.getByRole('textbox', { name }));
  await waitFor(() => { for (const field of fields()) expect(field).toBeDisabled(); });
  answer({ written: false, errors: [], warnings: [], startedTeams: 0, uses: [] });
  await waitFor(() => { expect(assign).toHaveBeenCalled(); });
  // Nor after it, while the browser leaves the page.
  for (const field of fields()) expect(field).toBeDisabled();
});

test('waits for a new problem\'s image, and warns of one that does not load', async () => {
  vi.stubGlobal('location', { ...window.location, assign });
  repo.getImageUploadSettings.mockResolvedValue({ enabled: true });
  repo.uploadImage.mockResolvedValue('https://durerinfo.hu/nincs.png');
  renderPage({ newProblem: true });
  await fillNewProblem();
  await screen.findByRole('button', { name: 'Kép feltöltése' });
  fireEvent.change(screen.getByTestId('image-file-hu'),
    { target: { files: [new File([new Uint8Array(10)], 'abra.png', { type: 'image/png' })] } });
  await screen.findByRole('img');
  await waitFor(() => { expect(screen.getByRole('button', { name: 'Mentés' })).toBeEnabled(); });
  fireEvent.click(screen.getByRole('button', { name: 'Mentés' }));
  await waitFor(() => { expect(repo.createProblem).toHaveBeenCalledTimes(1); });
  await act(async () => { await Promise.resolve(); });
  expect(repo.createProblem).not.toHaveBeenCalledWith(expect.anything(), { dryRun: false });
  fireEvent.error(screen.getByRole('img'));
  expect(await screen.findByText('A kép nem töltődik be a böngészőben.', { selector: 'li' })).toBeInTheDocument();
  fireEvent.click(await screen.findByRole('button', { name: 'Mentés így is' }));
  await waitFor(() => { expect(assign).toHaveBeenCalled(); });
  expect(repo.createProblem).toHaveBeenLastCalledWith(expect.anything(), { dryRun: false });
});

test('shows a start window stored earlier, which the next save removes', async () => {
  const startWindow = { opensAt: '2026-11-20T15:00+01:00' };
  repo.getCompetition.mockResolvedValue({ ...competition, startWindow, configStartWindow: startWindow, competition: { ...config, startWindow } });
  const view = renderPage({ competitionId: ID });
  expect(await screen.findByText(/^Versenyként csak ekkor indítható: 2026/)).toBeInTheDocument();
  view.unmount();
  renderPage({ competitionId: ID, edit: true });
  expect(await screen.findByRole('note')).toHaveTextContent(/Ez a korlát a mentéssel megszűnik/);
  fireEvent.click(screen.getByRole('button', { name: 'Tovább: ellenőrzés' }));
  await waitFor(() => { expect(repo.saveCompetition).toHaveBeenCalled(); });
  const [change] = repo.saveCompetition.mock.calls[0] ?? [];
  expect((change as { competition: CompetitionConfig }).competition).toEqual(config);
});

test('makes a new set\'s id from its title, which it asks for', async () => {
  renderPage({ newCompetition: true });
  const title = await screen.findByRole('textbox', { name: 'A feladatsor címe' });
  const next = screen.getByRole('button', { name: 'Tovább: ellenőrzés' });
  fireEvent.click(next);
  expect(await screen.findByText('Adj címet a feladatsornak.')).toBeInTheDocument();
  expect(repo.createCompetition).not.toHaveBeenCalled();
  const createdId = async () => {
    fireEvent.click(next);
    await waitFor(() => { expect(repo.createCompetition).toHaveBeenCalled(); });
    const [change] = repo.createCompetition.mock.calls[0] as unknown as [{ competition: CompetitionConfig }];
    return change.competition.id;
  };
  // Nothing in it a slug takes.
  fireEvent.change(title, { target: { value: '???' } });
  expect(await createdId()).toMatch(/^[a-z0-9]+--feladatsor$/);
});

test('turns practice on from the list, which then opens and copies the link', async () => {
  const writeText = vi.fn((_text: string) => Promise.resolve());
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
  renderPage();
  fireEvent.click(await screen.findByRole('button', { name: 'Gyakorlás bekapcsolása: Szakkör' }));
  expect(screen.getByRole('dialog')).toHaveTextContent(/Szakkör.*csak a verseny után kapcsold be/);
  fireEvent.click(screen.getByRole('button', { name: 'Bekapcsolás' }));
  const url = `${window.location.origin}/gyakorlo/gyakorlo-token`;
  // The closing dialog hides the page behind it from the accessibility tree until it is gone.
  expect(await screen.findByRole('link', { name: 'A gyakorlás megnyitása: Szakkör' })).toHaveAttribute('href', url);
  expect(repo.turnPracticeOn).toHaveBeenCalledExactlyOnceWith(ID);
  fireEvent.click(screen.getByRole('button', { name: 'A gyakorlás linkjének másolása: Szakkör' }));
  expect(writeText).toHaveBeenCalledWith(url);
  expect(await screen.findByText('A link a vágólapra került.')).toBeInTheDocument();
});

test('picks among the teacher\'s problems and the organisers\', an organisers\' one joining as the teacher\'s copy', async () => {
  renderPage({ competitionId: ID, edit: true });
  await screen.findByRole('heading', { name: 'Szakkör' });
  fireEvent.click(screen.getByRole('button', { name: '+ Meglévő feladat' }));
  const dialog = await screen.findByRole('dialog', { name: 'Meglévő feladat hozzáadása' });
  await waitFor(() => { expect(repo.searchProblems).toHaveBeenLastCalledWith({ q: '' }); });
  expect(within(dialog).queryByRole('combobox', { name: 'Tárolás' })).not.toBeInTheDocument();
  fireEvent.mouseDown(within(dialog).getByRole('combobox', { name: 'Kié' }));
  fireEvent.click(await screen.findByRole('option', { name: 'Szervezői' }));
  await waitFor(() => { expect(repo.searchProblems).toHaveBeenLastCalledWith({ q: '', owner: 'organisers' }); });

  const theirs = await within(dialog).findByRole('listitem', { name: 'szervezoi' });
  expect(within(theirs).getByText('szervezői')).toBeInTheDocument();
  // Where a problem is stored is the organisers' business.
  expect(within(theirs).queryByText('kód')).not.toBeInTheDocument();
  expect(within(within(dialog).getByRole('listitem', { name: 'sajat' })).getByText('saját')).toBeInTheDocument();
  fireEvent.click(within(theirs).getByRole('checkbox', { name: 'Kiválasztás: szervezoi' }));
  fireEvent.click(within(dialog).getByRole('button', { name: 'Hozzáadás (1)' }));
  await waitFor(() => { expect(screen.queryByRole('dialog')).not.toBeInTheDocument(); });
  expect(repo.ownProblem).toHaveBeenCalledWith(SZERVEZOI);

  fireEvent.click(screen.getByRole('button', { name: 'Tovább: ellenőrzés' }));
  await waitFor(() => { expect(repo.saveCompetition).toHaveBeenCalled(); });
  const [change] = repo.saveCompetition.mock.calls[0] ?? [];
  expect((change as { competition: CompetitionConfig }).competition.relay?.problems)
    .toEqual([{ problemId: SAJAT, points: 3 }, { problemId: COPY, points: 3 }]);
});

test('filters the picker by the teacher\'s competitions and the organisers\', grouped', async () => {
  renderPage({ competitionId: ID, edit: true });
  await screen.findByRole('heading', { name: 'Szakkör' });
  fireEvent.click(screen.getByRole('button', { name: '+ Meglévő feladat' }));
  const dialog = await screen.findByRole('dialog', { name: 'Meglévő feladat hozzáadása' });
  await waitFor(() => { expect(repo.getPickerCompetitions).toHaveBeenCalled(); });
  fireEvent.mouseDown(within(dialog).getByRole('combobox', { name: 'Feladatsor' }));
  const options = within(await screen.findByRole('listbox'));
  expect(options.getByText('Saját feladatsoraim')).toBeInTheDocument();
  expect(options.getByText('Szervezők feladatsorai')).toBeInTheDocument();
  expect(options.getByRole('option', { name: 'Szakkör (ez a feladatsor)' })).toBeInTheDocument();
  fireEvent.click(options.getByRole('option', { name: /19.*online.*C/ }));
  await waitFor(() => { expect(repo.searchProblems).toHaveBeenLastCalledWith({ q: '', competition: ORGANISERS_ID }); });
});

test('keeps the picker open, saying why, when a copy is refused', async () => {
  repo.ownProblem.mockResolvedValue({ created: false, errors: ['feladat x: ez az azonosító már foglalt'] } as never);
  renderPage({ competitionId: ID, edit: true });
  await screen.findByRole('heading', { name: 'Szakkör' });
  fireEvent.click(screen.getByRole('button', { name: '+ Meglévő feladat' }));
  const dialog = await screen.findByRole('dialog', { name: 'Meglévő feladat hozzáadása' });
  const theirs = await within(dialog).findByRole('listitem', { name: 'szervezoi' });
  fireEvent.click(within(theirs).getByRole('checkbox', { name: 'Kiválasztás: szervezoi' }));
  fireEvent.click(within(dialog).getByRole('button', { name: 'Hozzáadás (1)' }));
  expect(await within(dialog).findByRole('alert')).toHaveTextContent('feladat x: ez az azonosító már foglalt');
});

test('makes a new competition a Hungarian relay of the Egyéb kind, offering nothing more', async () => {
  renderPage({ newCompetition: true });
  await screen.findByRole('heading', { name: 'Váltó' });
  expect(screen.getByRole('link', { name: 'Feladatsorok' })).toHaveAttribute('href', '/tanar');
  for (const offered of ['Dürer-forduló', 'Egyéb']) expect(screen.queryByRole('button', { name: offered })).not.toBeInTheDocument();
  expect(screen.queryByRole('combobox', { name: 'Kiadás' })).not.toBeInTheDocument();
  expect(screen.queryByRole('checkbox', { name: 'Van váltó' })).not.toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Stratégiás játék' })).not.toBeInTheDocument();
  expect(screen.queryByText('Nyelvek')).not.toBeInTheDocument();
  expect(screen.queryByRole('checkbox', { name: 'angol' })).not.toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: 'A feladatsor címe' })).toBeInTheDocument();
  expect(screen.queryByRole('textbox', { name: /^Címke, angol/ })).not.toBeInTheDocument();
  expect(screen.queryByRole('textbox', { name: /^Továbbjutási pontszám/ })).not.toBeInTheDocument();
  expect(screen.queryByRole('textbox', { name: /^Záróüzenet/ })).not.toBeInTheDocument();
  expect(screen.queryByRole('textbox', { name: 'Név az azonosítóban' })).not.toBeInTheDocument();
  expect(screen.queryByRole('textbox', { name: /^Indítás/ })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: '+ Meglévő feladat' })).toBeInTheDocument();
  expect(repo.getStrategyGameIds).toHaveBeenCalled();
});

test('saves a stored competition with more than a teacher sets as a Hungarian relay alone', async () => {
  repo.getCompetition.mockResolvedValue({ ...competition, competition: {
    ...config, languages: ['hu', 'en'], metadata: { kind: 'other', label: { hu: 'Szakkör', en: 'Club' } },
    strategy: { durationMinutes: 30, gameId: '19o-c' }, advancingPoints: 40, finishMessage: { hu: 'Köszönjük!' },
  } });
  renderPage({ competitionId: ID, edit: true });
  await screen.findByRole('heading', { name: 'Szakkör' });
  expect(screen.getByText('● Mentetlen változások')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Tovább: ellenőrzés' }));
  await waitFor(() => { expect(repo.saveCompetition).toHaveBeenCalled(); });
  const [change] = repo.saveCompetition.mock.calls[0] ?? [];
  expect((change as { competition: CompetitionConfig }).competition).toEqual(config);
});

test('shows an organisers\' problem read-only, with no delete', async () => {
  repo.getProblem.mockResolvedValue({
    problem: problem(SZERVEZOI, 'Szervezői kérdés?'), storedIn: 'database', uses: [], startedTeams: 0, owner: 'organisers',
  });
  renderPage({ problemId: SZERVEZOI });
  expect(await screen.findByRole('note')).toHaveTextContent(/^A szervezők feladata: itt nem szerkeszthető/);
  expect(screen.getByRole('textbox', { name: 'Válasz' })).toBeDisabled();
  expect(screen.queryByRole('button', { name: /törlése/ })).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Feladataim' })).toHaveAttribute('href', '/tanar?tab=problems');
});

test('uploads an image to the teacher\'s own folder, and offers none on an organisers\' problem', async () => {
  const UPLOADED = 'https://images.example/dev/teacher/t1/0123.png';
  repo.getImageUploadSettings.mockResolvedValue({ enabled: true });
  repo.uploadImage.mockResolvedValue(UPLOADED);
  repo.getProblem.mockResolvedValue({
    problem: problem(SAJAT, 'Saját kérdés?'), storedIn: 'database', uses: [], startedTeams: 0, owner: 'own',
  });
  const view = renderPage({ problemId: SAJAT });
  await screen.findByRole('button', { name: 'Kép feltöltése' });
  // A teacher's competitions are Hungarian alone, so their problems are too.
  expect(screen.queryByRole('region', { name: /angol/ })).not.toBeInTheDocument();
  expect(screen.queryByRole('textbox', { name: /angol/ })).not.toBeInTheDocument();
  expect(screen.queryByText(/magyar/i)).not.toBeInTheDocument();
  expect(screen.queryByRole('textbox', { name: /^Kép címe/ })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Kép eltávolítása' })).not.toBeInTheDocument();
  const file = new File([new Uint8Array(10)], 'abra.png', { type: 'image/png' });
  fireEvent.change(screen.getByTestId('image-file-hu'), { target: { files: [file] } });
  const preview = screen.getByRole('region', { name: 'Így látja a résztvevő' });
  await waitFor(() => { expect(preview.querySelector('img')).toHaveAttribute('src', UPLOADED); });
  expect(repo.uploadImage).toHaveBeenCalledWith(file);
  view.unmount();

  repo.getProblem.mockResolvedValue({
    problem: problem(SZERVEZOI, 'Szervezői kérdés?'), storedIn: 'database', uses: [], startedTeams: 0, owner: 'organisers',
  });
  renderPage({ problemId: SZERVEZOI });
  await screen.findByRole('note');
  expect(screen.queryByRole('button', { name: 'Kép feltöltése' })).not.toBeInTheDocument();
});

test('removes a problem\'s image, a hidden language\'s included, which would show in its place', async () => {
  const imageUrl = 'https://durerinfo.hu/kocka.png';
  repo.getProblem.mockResolvedValue({
    problem: { id: SAJAT, answer: 1, content: { hu: { problemText: 'Kérdés?', imageUrl }, en: { problemText: 'Question?', imageUrl } } },
    storedIn: 'database', uses: [], startedTeams: 0, owner: 'own',
  });
  repo.saveProblem.mockResolvedValue({ written: false, errors: [], warnings: [], uses: [], startedTeams: 0 } as never);
  renderPage({ problemId: SAJAT });
  const preview = await screen.findByRole('region', { name: 'Így látja a résztvevő' });
  expect(preview.querySelector('img')).toHaveAttribute('src', imageUrl);
  fireEvent.click(screen.getByRole('button', { name: 'Kép eltávolítása' }));
  expect(preview.querySelector('img')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Tovább: ellenőrzés' }));
  await waitFor(() => { expect(repo.saveProblem).toHaveBeenCalled(); });
  const [saved] = repo.saveProblem.mock.calls[0] as unknown as [{ content: unknown }];
  expect(saved.content).toEqual({ hu: { problemText: 'Kérdés?' }, en: { problemText: 'Question?' } });
  // The review names the language of neither text nor image.
  const changes = await screen.findByRole('region', { name: 'Változások' });
  expect(within(changes).getByText('Kép')).toBeInTheDocument();
});

test('offers the header no account until a teacher is logged in, and its logout ends the session', async () => {
  repo.getTeacher.mockResolvedValue(null);
  const view = renderPage();
  await screen.findByRole('status');
  expect(screen.queryByRole('button', { name: /^Fiók/ })).not.toBeInTheDocument();
  view.unmount();

  repo.getTeacher.mockResolvedValue({ id: 't1', name: 'Kiss Anna' });
  vi.stubGlobal('location', { ...window.location, assign });
  renderPage();
  fireEvent.click(await screen.findByRole('button', { name: 'Fiók: Kiss Anna' }));
  await waitFor(() => { expect(assign).toHaveBeenCalledWith('/tanar'); });
  expect(repo.logout).toHaveBeenCalled();
});

test('lists the teacher\'s participants on their tab, with their join codes, under their competition\'s title', async () => {
  renderPage();
  fireEvent.click(await screen.findByRole('tab', { name: 'Résztvevők' }));
  expect(window.location.search).toBe('?tab=participants');
  const table = await screen.findByRole('table', { name: 'Résztvevők' });
  const row = within(table).getByRole('row', { name: /Euler/ });
  expect(within(row).getByText('Szakkör')).toBeInTheDocument();
  expect(within(row).getByText('kod-1')).toBeInTheDocument();
  expect(within(row).getAllByRole('cell').map(cell => cell.textContent)).toEqual(
    ['Euler', 'Szakkör', 'kod-1', 'Befejezte', '12', '3', '9']);
  // Still playing: no score yet.
  expect(within(within(table).getByRole('row', { name: /Fermat/ })).getAllByRole('cell').slice(3).map(cell => cell.textContent))
    .toEqual(['Folyamatban', '', '', '']);
  // The CSV holds the results, and the join codes leave by their own button.
  const headers = within(table).getAllByRole('columnheader');
  expect(headers.map(header => header.textContent)).toEqual(['Név', 'Feladatsor', 'Belépőkód', 'Váltó', 'Pont', '1. feladat', '2. feladat']);
  expect(headers.filter(header => header.dataset.exported === 'false').map(header => header.textContent)).toEqual(['Belépőkód']);
  expect(screen.getByRole('button', { name: 'Letöltés CSV-ként' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Mind a(z) 2 résztvevő letöltése belépőkódokkal' })).toBeInTheDocument();
});

test('imports a file through the teacher\'s route, then lists the teams again', async () => {
  window.history.replaceState(null, '', '/tanar?tab=participants');
  renderPage();
  await screen.findByRole('table', { name: 'Résztvevők' });
  const file = new File(['Teamname\tCompetition\nGauss\t' + ID + '\n'], 'csapatok.tsv');
  fireEvent.change(screen.getByTestId('importTeamsFile'), { target: { files: [file] } });
  repo.getTeams.mockResolvedValue([
    team('Euler', 'kod-1', { state: 'NOT STARTED' }), team('Gauss', 'kod-2', { state: 'NOT STARTED' }),
  ]);
  fireEvent.click(screen.getByRole('button', { name: 'Importálás indítása' }));
  expect(await screen.findByTestId('importTeamsSummary')).toHaveTextContent('1 résztvevő importálva, 1 sor hibás.');
  expect(repo.importTeams).toHaveBeenCalledWith(file);
  expect(screen.getByText('2. sor: hiányzik a név (Teamname).')).toBeInTheDocument();
  expect(await within(screen.getByRole('table', { name: 'Résztvevők' })).findByText('kod-2')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Az importáltak belépőkódjainak letöltése' })).toBeInTheDocument();
});

test('offers no import before the teacher has a competition to import into', async () => {
  repo.getCompetitions.mockResolvedValue([]);
  renderPage();
  expect(await screen.findByText(/Előbb készíts egy feladatsort/)).toBeInTheDocument();
  expect(screen.queryByTestId('importTeamsFile')).not.toBeInTheDocument();
  expect(repo.getTeams).not.toHaveBeenCalled();
});

test('copies a competition\'s id, which the import\'s Competition column takes', async () => {
  const writeText = vi.fn(() => Promise.resolve());
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
  renderPage();
  const table = await screen.findByRole('table', { name: 'Feladatsoraim' });
  fireEvent.click(within(table).getByRole('button', { name: `Másolás: ${ID}` }));
  await waitFor(() => { expect(writeText).toHaveBeenCalledWith(ID); });
});
