// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
// `toBeInTheDocument` and friends.
import '@testing-library/jest-dom';
import { SWRConfig } from 'swr';
import { ThemeProvider } from '@mui/material/styles';
import type { CompetitionConfig } from 'schemas';
import { AdminRepoProvider, ClientRepoProvider } from '../client-repo-context';
import { MockClientRepository } from '../mock-client-repository';
import type { AdminCompetitionDto, CompetitionWriteResultDto } from '../dto/TeamStateDto';
import { localInputValue, windowTime } from '../utils/window-time';
import { Layout } from './Layout';
import { CompetitionEditPage, NewCompetitionPage } from './CompetitionEditPage';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  Trans: () => null,
}));

const ID = 'aqvco71pta--csomag-teljes';
const metadata = { kind: 'competition', edition: 21, round: 'online', category: 'C' } as const;
const config: CompetitionConfig = {
  id: ID, languages: ['hu'], metadata,
  relay: { durationMinutes: 30, problems: [{ problemId: 'roow9oo75t--csomag-paros', points: 3 }] },
  strategy: { durationMinutes: 20, gameId: 'minta-ketkupac' },
};
const competition: AdminCompetitionDto = {
  id: ID, metadata, storedIn: 'database', startWindow: null, configStartWindow: null,
  competition: config, relayProblems: [], strategyGameIds: ['minta-ketkupac', 'minta-masik'], startedTeams: 0,
};
const clean: CompetitionWriteResultDto = { written: false, errors: [], warnings: [], startedTeams: 0 };

let repo: MockClientRepository;
const assign = vi.fn();

beforeEach(() => {
  repo = new MockClientRepository();
  vi.spyOn(repo, 'getCompetition').mockResolvedValue(competition);
  vi.spyOn(repo, 'saveCompetition').mockImplementation((_, { dryRun }) =>
    Promise.resolve(dryRun ? clean : { ...clean, written: true }));
  vi.stubGlobal('location', { ...window.location, assign });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  assign.mockReset();
});

const outerTheme = { palette: { primary: { main: '#11009E', contrastText: '#fff' } } };

const renderPage = (page = <CompetitionEditPage competitionId={ID}/>) => render(
  <ThemeProvider theme={outerTheme}><ClientRepoProvider value={repo}>
    <AdminRepoProvider value={repo}>
      <SWRConfig value={{ provider: () => new Map() }}>
        <Layout>
          {page}
        </Layout>
      </SWRConfig>
    </AdminRepoProvider>
  </ClientRepoProvider></ThemeProvider>,
);

const field = (name: string) => screen.getByRole('textbox', { name });
/// A date and time field, which has no role to find it by.
const timeField = (name: string) => screen.getByLabelText(name);
const type = (name: string, value: string) => { fireEvent.change(field(name), { target: { value } }); };
/// Whether the page asks the browser to confirm leaving it.
const leavePrevented = () => {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
};
const chooseEdition = async (edition: number) => {
  fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Kiadás' }));
  fireEvent.click(await screen.findByRole('option', { name: new RegExp(`^${edition}\\. `) }));
};
const next = () => { fireEvent.click(screen.getByRole('button', { name: 'Tovább: ellenőrzés' })); };

test('fills the form from the competition, and sends the changes on to a dry run, then a save', async () => {
  renderPage();
  await screen.findByRole('heading', { name: '21 online C' });
  expect(screen.getByRole('combobox', { name: 'Kiadás' })).toHaveTextContent('21. (27/28)');
  expect(field('Kategória')).toHaveValue('C');
  expect(screen.queryByText('● Mentetlen változások')).not.toBeInTheDocument();

  type('Kategória', 'D');
  type('Továbbjutási pontszám (nem kötelező)', '12');
  fireEvent.click(screen.getByRole('checkbox', { name: 'angol' }));
  expect(screen.getByText('● Mentetlen változások')).toBeInTheDocument();
  next();

  const changed: CompetitionConfig = {
    ...config, languages: ['hu', 'en'], advancingPoints: 12, metadata: { ...metadata, category: 'D' },
  };
  const rules = await screen.findByRole('region', { name: 'Amit a résztvevő a szabályok oldalon lát' });
  expect(repo.saveCompetition).toHaveBeenLastCalledWith({ competition: changed, problems: [] }, { dryRun: true });
  expect(within(rules).getByText('magyar és angol, a résztvevő választ')).toBeInTheDocument();
  expect(within(rules).getByText('1 feladat, 30 perc, összesen 3 pont (3)')).toBeInTheDocument();
  expect(within(rules).getByText('12 ponttól')).toBeInTheDocument();

  let promptedOnSave: boolean | undefined;
  assign.mockImplementation(() => { promptedOnSave = leavePrevented(); });
  fireEvent.click(screen.getByRole('button', { name: 'Mentés' }));
  // Gone once the saved state renders, which comes after the page is left.
  await waitFor(() => { expect(screen.queryByText('● Mentetlen változások')).not.toBeInTheDocument(); });
  expect(assign).toHaveBeenCalledWith(`/admin/competition/${ID}?saved=1`);
  // Asked as the page is left, before React renders the saved state.
  expect(promptedOnSave).toBe(false);
  expect(repo.saveCompetition).toHaveBeenLastCalledWith({ competition: changed, problems: [] }, { dryRun: false });
});

test('shows the server\'s errors and warnings, and saves nothing while there is an error', async () => {
  vi.spyOn(repo, 'saveCompetition').mockResolvedValue({
    ...clean, startedTeams: 1,
    errors: ['verseny x: a stratégiás játék hossza (0) nem pozitív egész számú perc'],
    warnings: ['1 résztvevő már elindított meccset ebben a versenyben.'],
  });
  renderPage();
  await screen.findByRole('heading', { name: '21 online C' });
  fireEvent.click(screen.getByRole('checkbox', { name: 'Van stratégiás játék' }));
  next();

  const errors = await screen.findByRole('region', { name: '1 hiba, ezek miatt még nem menthető' });
  expect(within(errors).getByText(/nem pozitív egész számú perc/)).toBeInTheDocument();
  expect(screen.getByRole('region', { name: '1 figyelmeztetés' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Mentés' })).toBeDisabled();
  // A changed line of the rules says what it was.
  expect(screen.getByText('Stratégiás játék').nextElementSibling).toHaveTextContent('nincs · eddig: minta-ketkupac, 20 perc');
  expect(screen.getByText('Nyelv').nextElementSibling).not.toHaveTextContent('eddig');

  fireEvent.click(screen.getByRole('button', { name: 'Vissza: beállítások' }));
  expect(screen.getByRole('checkbox', { name: 'Van stratégiás játék' })).not.toBeChecked();
});

test('goes on to the review only once something has changed', async () => {
  renderPage();
  await screen.findByRole('heading', { name: '21 online C' });
  const nextButton = screen.getByRole('button', { name: 'Tovább: ellenőrzés' });
  expect(nextButton).toBeDisabled();
  expect(screen.getByText('Még nincs mit menteni.')).toBeInTheDocument();

  type('Kategória', 'D');
  expect(nextButton).toBeEnabled();
  type('Kategória', 'C');
  expect(nextButton).toBeDisabled();
});

test('fills a window field with the current time', async () => {
  renderPage();
  await screen.findByRole('heading', { name: '21 online C' });
  fireEvent.click(screen.getByRole('button', { name: 'Indítás ettől: most' }));
  expect((timeField('Indítás ettől') as HTMLInputElement).value).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/);
});

// A regression: the review read an unparseable window time out as a date,
// which threw, and the page fell to the error boundary.
test('reviews a window the server will refuse, a close with no start, without breaking', async () => {
  vi.spyOn(repo, 'saveCompetition').mockResolvedValue({ ...clean, errors: ['verseny: a kezdete hibás'] });
  renderPage();
  await screen.findByRole('heading', { name: '21 online C' });
  fireEvent.click(screen.getByRole('button', { name: 'Indítás eddig: most' }));
  next();

  const rules = await screen.findByRole('region', { name: 'Amit a résztvevő a szabályok oldalon lát' });
  expect(within(rules).getByText(/^hibás:/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Mentés' })).toBeDisabled();
});

test('names a number field holding no number as it is typed, and on Tovább stays, focusing it', async () => {
  renderPage();
  await screen.findByRole('heading', { name: '21 online C' });
  type('Továbbjutási pontszám (nem kötelező)', 'sok');
  expect(field('Továbbjutási pontszám (nem kötelező)')).toHaveAccessibleDescription('Egész számot írj ide.');
  next();
  expect(await screen.findByRole('alert')).toHaveTextContent('Előbb javítsd a pirossal jelölt mezőket.');
  await waitFor(() => { expect(field('Továbbjutási pontszám (nem kötelező)')).toHaveFocus(); });
  expect(repo.saveCompetition).not.toHaveBeenCalled();
});

test('names an empty field the form needs only once Tovább is pressed', async () => {
  renderPage();
  await screen.findByRole('heading', { name: '21 online C' });
  const minutes = screen.getAllByRole('textbox', { name: 'Időtartam (perc)' })[0];
  fireEvent.change(minutes, { target: { value: '' } });
  expect(minutes).toHaveAttribute('aria-invalid', 'false');
  next();
  await waitFor(() => { expect(minutes).toHaveFocus(); });
  expect(minutes).toHaveAccessibleDescription('Egész számot írj ide.');
  fireEvent.change(minutes, { target: { value: '45' } });
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('warns before leaving with unsaved changes, and not without', async () => {
  renderPage();
  await screen.findByRole('heading', { name: '21 online C' });
  expect(leavePrevented()).toBe(false);
  type('Kategória', 'D');
  expect(leavePrevented()).toBe(true);
});

test('of a competition held in code, starts from the window in force, and saves any change', async () => {
  const codeWindow = { opensAt: '2099-01-01T14:00+01:00' };
  const setApart = { opensAt: '2099-02-01T14:00+01:00' };
  vi.spyOn(repo, 'getCompetition').mockResolvedValue({
    ...competition, storedIn: 'code', competition: { ...config, startWindow: codeWindow },
    startWindow: setApart, configStartWindow: codeWindow,
  });
  renderPage();
  await screen.findByRole('heading', { name: '21 online C' });
  expect(screen.getByRole('note')).toHaveTextContent('az egész verseny másolata kerül ennek a szervernek az adatbázisába');
  expect(timeField('Indítás ettől')).toHaveValue(localInputValue(setApart.opensAt));

  fireEvent.click(screen.getByRole('button', { name: 'Vissza a kódbeli ablakhoz' }));
  expect(timeField('Indítás ettől')).toHaveValue(localInputValue(codeWindow.opensAt));
  fireEvent.change(timeField('Indítás ettől'), { target: { value: '2099-03-01T14:00' } });
  type('Továbbjutási pontszám (nem kötelező)', '12');
  next();

  await screen.findByRole('region', { name: 'Amit a résztvevő a szabályok oldalon lát' });
  expect(repo.saveCompetition).toHaveBeenLastCalledWith(
    { competition: { ...config, startWindow: { opensAt: windowTime(new Date('2099-03-01T14:00')) }, advancingPoints: 12 }, problems: [] }, { dryRun: true });
});

test('of an archived competition, offers the start window alone, and sends the rest as it is', async () => {
  vi.spyOn(repo, 'getCompetition').mockResolvedValue({ ...competition, storedIn: 'archive' });
  renderPage();
  await screen.findByRole('heading', { name: '21 online C' });
  expect(screen.getByRole('note')).toHaveTextContent('csak az indítási ablaka módosítható');
  expect(screen.queryAllByRole('textbox')).toEqual([]);
  expect(screen.queryAllByRole('checkbox')).toEqual([]);

  fireEvent.change(timeField('Indítás ettől'), { target: { value: '2099-03-01T14:00' } });
  next();
  await screen.findByRole('region', { name: 'Amit a résztvevő a szabályok oldalon lát' });
  expect(repo.saveCompetition).toHaveBeenLastCalledWith(
    { competition: { ...config, startWindow: { opensAt: windowTime(new Date('2099-03-01T14:00')) } }, problems: [] }, { dryRun: true });
});

describe('composing the relay', () => {
  const PAROS = 'roow9oo75t--csomag-paros';
  const KOCKAK = '10iqp4vy6b--csomag-kockak';
  const paros = { id: PAROS, answer: 12, content: { hu: { problemText: 'Hány páros szám van?', help1: 'Számolj!' } } };
  const kockak = { id: KOCKAK, answer: 5, content: { hu: { problemText: 'Hány kocka van?' } } };
  const use = (position: number, points: number) => ({ competitionId: ID, metadata, position, points });
  const relayConfig: CompetitionConfig = {
    ...config,
    relay: { durationMinutes: 30, problems: [{ problemId: PAROS, points: 3 }, { problemId: KOCKAK, points: 4 }] },
  };
  const composed: AdminCompetitionDto = {
    ...competition, competition: relayConfig,
    relayProblems: [
      { problem: paros, points: 3, storedIn: 'database',
        uses: [use(1, 3), { competitionId: 'zzzzzzzzzz--masik', metadata, position: 2, points: 3 }] },
      { problem: kockak, points: 4, storedIn: 'database', uses: [use(2, 4)] },
    ],
  };
  const relayList = () => screen.getByRole('list', { name: 'A váltó feladatai' });
  const click = (name: string) => { fireEvent.click(screen.getByRole('button', { name })); };
  const lastChange = () => vi.mocked(repo.saveCompetition).mock.lastCall?.[0];

  beforeEach(() => { vi.spyOn(repo, 'getCompetition').mockResolvedValue(composed); });

  test('reorders, re-points and removes the relay\'s problems', async () => {
    renderPage();
    await screen.findByRole('heading', { name: '21 online C' });
    expect(within(relayList()).getAllByRole('listitem').map(item => item.textContent))
      .toEqual([expect.stringContaining('csomag-paros'), expect.stringContaining('csomag-kockak')]);
    expect(screen.getByRole('button', { name: 'Feljebb: 1. feladat' })).toBeDisabled();

    click('Lejjebb: 1. feladat');
    type('Pont, 1. feladat', '6');
    next();
    await screen.findByRole('region', { name: 'A váltó feladatai a mentés után' });
    expect(lastChange()).toEqual({
      competition: { ...relayConfig, relay: { durationMinutes: 30,
        problems: [{ problemId: KOCKAK, points: 6 }, { problemId: PAROS, points: 3 }] } },
      problems: [],
    });

    click('Vissza: beállítások');
    click('Eltávolítás: 2. feladat');
    next();
    const review = await screen.findByRole('region', { name: 'A váltó feladatai a mentés után' });
    expect(within(review).getByText(/Kikerül a váltóból: csomag-paros/)).toBeInTheDocument();
    expect(lastChange()?.competition.relay?.problems).toEqual([{ problemId: KOCKAK, points: 6 }]);
  });

  test('adds a new problem, written with the competition on its save', async () => {
    renderPage();
    await screen.findByRole('heading', { name: '21 online C' });
    click('+ Új feladat');
    // At 3, whatever the one before it is worth.
    expect(field('Pont, 3. feladat')).toHaveValue('3');
    type('Név az azonosítóban', 'uj-feladat');
    type('Válasz', '42');
    type('Szöveg (LaTeX), magyar', 'Mennyi $6 \\cdot 7$?');
    next();

    const review = await screen.findByRole('region', { name: 'A váltó feladatai a mentés után' });
    expect(within(review).getByText('· új feladat')).toBeInTheDocument();
    const change = lastChange();
    const id = change?.problems[0]?.id ?? '';
    expect(id).toMatch(/^[0-9a-z]{10}--uj-feladat$/);
    expect(change?.problems).toEqual([{ id, answer: 42, content: { hu: { problemText: 'Mennyi $6 \\cdot 7$?' } } }]);
    expect(change?.competition.relay?.problems.at(-1)).toEqual({ problemId: id, points: 3 });

    fireEvent.click(screen.getByRole('button', { name: 'Mentés' }));
    await waitFor(() => { expect(assign).toHaveBeenCalled(); });
    expect(repo.saveCompetition).toHaveBeenLastCalledWith(change, { dryRun: false });
  });

  test('holds the review back until a new problem\'s image upload answers, its card closed or not', async () => {
    const UPLOADED = 'https://images.example/dev/0123.png';
    let answer: (url: string) => void = () => undefined;
    vi.spyOn(repo, 'getImageUploadSettings').mockResolvedValue({ enabled: true });
    vi.spyOn(repo, 'uploadImage').mockReturnValue(new Promise(resolve => { answer = resolve; }));
    renderPage();
    await screen.findByRole('heading', { name: '21 online C' });
    click('+ Új feladat');
    type('Név az azonosítóban', 'uj-feladat');
    type('Válasz', '42');
    type('Szöveg (LaTeX), magyar', 'Mennyi $6 \\cdot 7$?');
    const nextButton = screen.getByRole('button', { name: 'Tovább: ellenőrzés' });
    expect(nextButton).toBeEnabled();
    await screen.findByRole('button', { name: 'Kép feltöltése, magyar' });
    fireEvent.change(screen.getByTestId('image-file-hu'),
      { target: { files: [new File([new Uint8Array(10)], 'abra.png', { type: 'image/png' })] } });
    await waitFor(() => { expect(nextButton).toBeDisabled(); });
    click('Szerkesztés: 3. feladat');
    expect(screen.queryByRole('button', { name: 'Kép feltöltése, magyar' })).not.toBeInTheDocument();
    expect(nextButton).toBeDisabled();

    answer(UPLOADED);
    await waitFor(() => { expect(nextButton).toBeEnabled(); });
    next();
    await screen.findByRole('region', { name: 'A váltó feladatai a mentés után' });
    expect(lastChange()?.problems[0]?.content.hu?.imageUrl).toBe(UPLOADED);
  });

  test('replaces a shared problem with a copy in this relay only', async () => {
    renderPage();
    await screen.findByRole('heading', { name: '21 online C' });
    expect(within(relayList()).getByText('2 helyen használt')).toBeInTheDocument();
    click('Másolat: 1. feladat');
    expect(within(relayList()).getByText('másolat: csomag-paros')).toBeInTheDocument();
    expect(field('Név az azonosítóban')).toHaveValue('csomag-paros');
    expect(field('Válasz')).toHaveValue('12');
    type('Szöveg (LaTeX), magyar', 'Hány páratlan szám van?');
    next();

    await screen.findByRole('region', { name: 'A váltó feladatai a mentés után' });
    const change = lastChange();
    const id = change?.problems[0]?.id ?? '';
    expect(id).toMatch(/^[0-9a-z]{10}--csomag-paros$/);
    expect(id).not.toBe(PAROS);
    // The hints go with the copy, as the problem editor keeps them.
    expect(change?.problems).toEqual(
      [{ id, answer: 12, content: { hu: { problemText: 'Hány páratlan szám van?', help1: 'Számolj!' } } }]);
    expect(change?.competition.relay?.problems).toEqual([{ problemId: id, points: 3 }, { problemId: KOCKAK, points: 4 }]);
  });

  test('adds problems another relay uses, by id, and marks those already in this one', async () => {
    const HAROMSZOG = '7q1wniz55w--csomag-haromszog';
    const haromszog = { id: HAROMSZOG, answer: 9, content: { hu: { problemText: 'Hány háromszög van?' } } };
    const OTHER = 'zzzzzzzzzz--masik';
    const otherUse = { competitionId: OTHER, metadata: { ...metadata, category: 'D' }, position: 1, points: 2 };
    vi.spyOn(repo, 'getCompetitions').mockResolvedValue([
      { id: OTHER, metadata: otherUse.metadata, startWindow: null, configStartWindow: null, storedIn: 'database' },
    ]);
    const search = vi.spyOn(repo, 'searchProblems').mockImplementation(({ competition: id }) => Promise.resolve({
      truncated: false,
      problems: id === OTHER
        ? [{ problem: haromszog, storedIn: 'database', uses: [otherUse] },
          { problem: paros, storedIn: 'database', uses: [use(1, 3), { ...otherUse, position: 2 }] }]
        : [],
    }));
    renderPage();
    await screen.findByRole('heading', { name: '21 online C' });
    click('+ Meglévő feladat');
    const dialog = await screen.findByRole('dialog', { name: 'Meglévő feladat hozzáadása' });
    fireEvent.mouseDown(within(dialog).getByRole('combobox', { name: 'Verseny' }));
    fireEvent.click(await screen.findByRole('option', { name: '21 online D' }));
    // A competition's problems wherever they are stored.
    await waitFor(() => { expect(search).toHaveBeenLastCalledWith({ q: '', competition: OTHER }); });
    expect(within(dialog).getByRole('combobox', { name: 'Tárolás' })).toHaveTextContent('Bármelyik');

    const results = await within(dialog).findByRole('list', { name: 'Találatok' });
    expect(within(results).getByRole('checkbox', { name: 'Kiválasztás: csomag-paros' })).toBeDisabled();
    expect(within(results).getByText('már a váltóban')).toBeInTheDocument();
    fireEvent.click(within(results).getByRole('button', { name: 'Előnézet: csomag-haromszog' }));
    expect(within(results).getByRole('region', { name: 'Így látja a résztvevő: csomag-haromszog' })).toBeInTheDocument();
    fireEvent.click(within(results).getByRole('checkbox', { name: 'Kiválasztás: csomag-haromszog' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Hozzáadás (1)' }));
    await waitFor(() => { expect(screen.queryByRole('dialog')).not.toBeInTheDocument(); });

    const added = within(relayList()).getByRole('listitem', { name: '3. feladat' });
    expect(within(added).getByText('hozzáadva')).toBeInTheDocument();
    expect(within(added).getByText('Hány háromszög van?')).toBeInTheDocument();
    expect(field('Pont, 3. feladat')).toHaveValue('3');
    next();
    const review = await screen.findByRole('region', { name: 'A váltó feladatai a mentés után' });
    expect(within(review).getByText('· meglévő feladat, hozzáadva')).toBeInTheDocument();
    expect(lastChange()).toEqual({
      competition: { ...relayConfig, relay: { durationMinutes: 30,
        problems: [...relayConfig.relay?.problems ?? [], { problemId: HAROMSZOG, points: 3 }] } },
      problems: [],
    });
  });

  test('adds a problem held in code, marked "kód", to be edited or copied (#831)', async () => {
    const KORONGOK = 'k5g58wuf6h--minta-korongok';
    const korongok = { id: KORONGOK, answer: 7, content: { hu: { problemText: 'Hány korong van?' } } };
    const search = vi.spyOn(repo, 'searchProblems').mockImplementation(({ stored }) => Promise.resolve({
      truncated: false, problems: stored === 'database' ? [] : [{ problem: korongok, storedIn: 'code', uses: [] }],
    }));
    renderPage();
    await screen.findByRole('heading', { name: '21 online C' });
    click('+ Meglévő feladat');
    const dialog = await screen.findByRole('dialog', { name: 'Meglévő feladat hozzáadása' });
    // Among the database's problems first, the most common reuse.
    await waitFor(() => { expect(search).toHaveBeenLastCalledWith({ q: '', stored: 'database' }); });
    expect(await within(dialog).findByText('Nincs ilyen feladat.')).toBeInTheDocument();
    fireEvent.mouseDown(within(dialog).getByRole('combobox', { name: 'Tárolás' }));
    fireEvent.click(await screen.findByRole('option', { name: 'Kód' }));
    await waitFor(() => { expect(search).toHaveBeenLastCalledWith({ q: '', stored: 'code' }); });
    const result = await within(dialog).findByRole('listitem', { name: 'minta-korongok' });
    expect(within(result).getByText('kód')).toBeInTheDocument();
    fireEvent.click(within(result).getByRole('checkbox', { name: 'Kiválasztás: minta-korongok' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Hozzáadás (1)' }));
    await waitFor(() => { expect(screen.queryByRole('dialog')).not.toBeInTheDocument(); });

    const added = within(relayList()).getByRole('listitem', { name: '3. feladat' });
    expect(within(added).getByRole('link', { name: 'Szerkesztés: 3. feladat' })).toBeInTheDocument();
    click('Másolat: 3. feladat');
    expect(within(relayList()).getByText('másolat: minta-korongok')).toBeInTheDocument();
    expect(field('Név az azonosítóban')).toHaveValue('minta-korongok');
  });

  test('stays on the form, naming the entry, while a new problem has no slug or answer, or points are no number', async () => {
    renderPage();
    await screen.findByRole('heading', { name: '21 online C' });
    click('+ Új feladat');
    type('Pont, 1. feladat', 'sok');
    type('Név az azonosítóban', 'Új feladat');
    next();
    expect(await screen.findByText('Kisbetűk és számok, a szavak között egy-egy kötőjel, ékezet nélkül.')).toBeInTheDocument();
    expect(field('Pont, 1. feladat')).toHaveAccessibleDescription('Egész számot írj ide.');
    expect(field('Válasz')).toHaveAccessibleDescription('Egész számot írj ide.');
    expect(repo.saveCompetition).not.toHaveBeenCalled();
  });

  test('keeps the relay editable once a team has started, saying how many have', async () => {
    vi.spyOn(repo, 'getCompetition').mockResolvedValue({ ...composed, startedTeams: 3 });
    renderPage();
    await screen.findByRole('heading', { name: '21 online C' });
    expect(screen.getByRole('note')).toHaveTextContent(/^3 résztvevő már elindított meccset/);
    expect(field('Pont, 1. feladat')).toBeEnabled();
    for (const name of ['+ Új feladat', '+ Meglévő feladat', 'Eltávolítás: 1. feladat']) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument();
    }
  });
});

describe('a new competition', () => {
  beforeEach(() => {
    vi.spyOn(repo, 'getStrategyGameIds').mockResolvedValue(['minta-ketkupac', 'minta-masik']);
    vi.spyOn(repo, 'createCompetition').mockImplementation((_, { dryRun }) =>
      Promise.resolve(dryRun ? clean : { ...clean, written: true }));
  });
  const renderNew = () => renderPage(<NewCompetitionPage/>);
  const created = () => vi.mocked(repo.createCompetition).mock.lastCall?.[0].competition;

  test('starts from an empty draft, offers the id\'s slug from the settings, and creates it, then opens its page', async () => {
    renderNew();
    await screen.findByRole('heading', { name: 'Új verseny' });
    expect(screen.getByRole('navigation', { name: 'Útvonal' })).toHaveTextContent('Versenyek › Új verseny');
    expect(screen.getByRole('link', { name: 'Mégse' })).toHaveAttribute('href', '/admin?tab=competitions');
    await chooseEdition(21);
    type('Kategória', 'C');
    expect(field('Név az azonosítóban')).toHaveValue('');
    expect(field('Név az azonosítóban')).toHaveAttribute('placeholder', '21-online-c');
    expect(screen.getByText(/^Azonosító: [0-9a-z]{10}--21-online-c \(mentés után nem változik\)$/)).toBeInTheDocument();
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Játék azonosítója' }));
    fireEvent.click(await screen.findByRole('option', { name: 'minta-masik' }));
    next();

    await screen.findByRole('region', { name: 'Amit a résztvevő a szabályok oldalon lát' });
    expect(repo.saveCompetition).not.toHaveBeenCalled();
    const competition = created();
    expect(competition?.id).toMatch(/^[0-9a-z]{10}--21-online-c$/);
    expect(competition).toEqual({
      id: competition?.id, languages: ['hu'],
      relay: { durationMinutes: 60, problems: [] }, strategy: { durationMinutes: 30, gameId: 'minta-masik' },
      metadata: { kind: 'competition', edition: 21, round: 'online', category: 'C' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Mentés' }));
    await waitFor(() => { expect(assign).toHaveBeenCalledWith(`/admin/competition/${competition?.id}?saved=1`); });
    expect(repo.createCompetition).toHaveBeenLastCalledWith({ competition, problems: [] }, { dryRun: false });
  });

  test('keeps a typed slug whatever the settings say, and refuses one that is no slug before asking the server', async () => {
    renderNew();
    await screen.findByRole('heading', { name: 'Új verseny' });
    type('Név az azonosítóban', 'Próba verseny');
    await chooseEdition(21);
    expect(field('Név az azonosítóban')).toHaveValue('Próba verseny');
    expect(screen.getByText('● Mentetlen változások')).toBeInTheDocument();
    next();
    expect(await screen.findByText('Kisbetűk és számjegyek, a szavak között egy-egy kötőjel.')).toBeInTheDocument();
    expect(repo.createCompetition).not.toHaveBeenCalled();

    type('Név az azonosítóban', 'proba-verseny');
    next();
    await screen.findByRole('region', { name: 'Amit a résztvevő a szabályok oldalon lát' });
    expect(created()?.id).toMatch(/^[0-9a-z]{10}--proba-verseny$/);
  });

  test('makes the slug from the címke while its field is empty, and asks for one or the other without either', async () => {
    renderNew();
    await screen.findByRole('heading', { name: 'Új verseny' });
    fireEvent.click(screen.getByRole('button', { name: 'Egyéb' }));
    expect(screen.getByText('Üresen a címkéből készül.')).toBeInTheDocument();
    next();
    expect(await screen.findByText('Adj meg címkét, vagy írj ide nevet.')).toBeInTheDocument();
    expect(repo.createCompetition).not.toHaveBeenCalled();

    type('Név az azonosítóban', 'kezzel');
    type('Név az azonosítóban', '');
    type('Címke, magyar', 'Téli gyakorló');
    expect(field('Név az azonosítóban')).toHaveAttribute('placeholder', 'teli-gyakorlo');
    next();
    await screen.findByRole('region', { name: 'Amit a résztvevő a szabályok oldalon lát' });
    expect(created()).toMatchObject({ id: expect.stringMatching(/^[0-9a-z]{10}--teli-gyakorlo$/) as unknown,
      metadata: { kind: 'other', label: { hu: 'Téli gyakorló' } } });
  });

  test('goes on to the review untouched, for the server to say what the draft lacks', async () => {
    vi.spyOn(repo, 'createCompetition').mockResolvedValue({ ...clean, errors: ['verseny …: nincs stratégiás játék'] });
    renderNew();
    await screen.findByRole('heading', { name: 'Új verseny' });
    fireEvent.click(screen.getByRole('button', { name: 'Egyéb' }));
    type('Címke, magyar', 'Őszi gyakorló');
    expect(field('Név az azonosítóban')).toHaveAttribute('placeholder', 'oszi-gyakorlo');
    next();
    expect(await screen.findByRole('region', { name: '1 hiba, ezek miatt még nem menthető' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mentés' })).toBeDisabled();
  });
});
