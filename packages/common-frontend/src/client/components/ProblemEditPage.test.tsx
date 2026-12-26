// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
// `toBeInTheDocument` and friends.
import '@testing-library/jest-dom';
import { SWRConfig } from 'swr';
import { ThemeProvider } from '@mui/material/styles';
import type { Problem } from 'schemas';
import { AdminRepoProvider, ClientRepoProvider } from '../client-repo-context';
import { MockClientRepository } from '../mock-client-repository';
import type { AdminCompetitionDto, AdminProblemDto, ProblemWriteResultDto } from '../dto/TeamStateDto';
import { Layout } from './Layout';
import { ProblemEditPage } from './ProblemEditPage';
import { I18nError } from '../utils/i18n-error';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  Trans: () => null,
}));

const COMPETITION = 'aqvco71pta--csomag-teljes';
const ID = '10iqp4vy6b--csomag-kockak';
const problem: Problem = {
  id: ID, answer: 27,
  content: {
    hu: { problemText: 'Hány kis kockából áll?', imageUrl: 'https://durerinfo.hu/kocka.png' },
    en: { problemText: 'How many small cubes?' },
  },
};
const uses = [
  { competitionId: '903xajr9et--csomag-valto', metadata: { kind: 'other', label: { hu: 'Gyakorló váltó' } }, position: 1, points: 3 },
  { competitionId: COMPETITION, metadata: { kind: 'competition', edition: 21, round: 'online', category: 'C' }, position: 2, points: 4 },
] as const satisfies AdminProblemDto['uses'];
const stored: AdminProblemDto = { problem, storedIn: 'database', uses: [...uses], startedTeams: 0 };
const BEFORE = 'roow9oo75t--csomag-paros';
const AFTER = 'w1d3mkb8xa--csomag-utolso';
// The competition it is opened from, its relay holding it second of three.
const competition: AdminCompetitionDto = {
  id: COMPETITION, metadata: uses[1].metadata, storedIn: 'database',
  competition: {
    id: COMPETITION, languages: ['hu', 'en'], metadata: uses[1].metadata,
    relay: { durationMinutes: 30, problems: [{ problemId: BEFORE, points: 3 }, { problemId: ID, points: 4 }, { problemId: AFTER, points: 5 }] },
  },
  relayProblems: [], strategyGameIds: [], startedTeams: 0,
};
const clean: ProblemWriteResultDto = { written: false, errors: [], warnings: [], startedTeams: 0, uses: [...uses] };

let repo: MockClientRepository;
const assign = vi.fn();

beforeEach(() => {
  repo = new MockClientRepository();
  vi.spyOn(repo, 'getProblem').mockResolvedValue(stored);
  vi.spyOn(repo, 'getCompetition').mockResolvedValue(competition);
  vi.spyOn(repo, 'saveProblem').mockImplementation((_, { dryRun }) =>
    Promise.resolve(dryRun ? clean : { ...clean, written: true }));
  vi.spyOn(repo, 'deleteProblem').mockResolvedValue({ deleted: true, errors: [] });
  vi.stubGlobal('location', { ...window.location, assign });
});

afterEach(() => {
  sessionStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  assign.mockReset();
});

const outerTheme = { palette: { primary: { main: '#11009E', contrastText: '#fff' } } };

const renderPage = async (competitionId: string | null = COMPETITION) => {
  render(
    <ThemeProvider theme={outerTheme}><ClientRepoProvider value={repo}>
      <AdminRepoProvider value={repo}>
        <SWRConfig value={{ provider: () => new Map() }}>
          <Layout>
            <ProblemEditPage competitionId={competitionId ?? undefined} problemId={ID}/>
          </Layout>
        </SWRConfig>
      </AdminRepoProvider>
    </ClientRepoProvider></ThemeProvider>,
  );
  await screen.findByRole('heading', { name: 'csomag-kockak' });
};

const field = (name: string) => screen.getByRole('textbox', { name });
const type = (name: string, value: string) => { fireEvent.change(field(name), { target: { value } }); };
const next = () => { fireEvent.click(screen.getByRole('button', { name: 'Tovább: ellenőrzés' })); };
const leavePrevented = () => {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
};

test('fills the form from the problem, lists what it reaches, and saves a fix after a dry run', async () => {
  await renderPage();
  expect(field('Válasz')).toHaveValue('27');
  expect(field('Szöveg (LaTeX), magyar')).toHaveValue('Hány kis kockából áll?');
  expect(field('Kép címe, magyar (nem kötelező)')).toHaveValue('https://durerinfo.hu/kocka.png');
  expect(field('Szöveg (LaTeX), angol')).toHaveValue('How many small cubes?');
  const reaches = screen.getByRole('region', { name: 'Ezekre a versenyekre hat ki' });
  expect(within(reaches).getByRole('link', { name: 'Gyakorló váltó · 1. feladat · 3 pont' })).toBeInTheDocument();
  expect(within(reaches).getByRole('link', { name: '21 online C · 2. feladat · 4 pont' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: '21 online C' })).toHaveAttribute('href', `/admin/competition/${COMPETITION}`);

  type('Szöveg (LaTeX), magyar', 'Hány kis kockából áll a nagy kocka?');
  type('Kép címe, angol (nem kötelező)', ' https://durerinfo.hu/cube.png ');
  expect(screen.getByText('● Mentetlen változások')).toBeInTheDocument();
  next();

  const fixed: Problem = {
    ...problem,
    content: {
      hu: { problemText: 'Hány kis kockából áll a nagy kocka?', imageUrl: 'https://durerinfo.hu/kocka.png' },
      en: { problemText: 'How many small cubes?', imageUrl: 'https://durerinfo.hu/cube.png' },
    },
  };
  const changes = await screen.findByRole('region', { name: 'Változások' });
  expect(repo.saveProblem).toHaveBeenLastCalledWith(fixed, { dryRun: true });
  expect(within(changes).getByText('Szöveg (LaTeX) (magyar)')).toBeInTheDocument();
  expect(within(changes).getByRole('deletion')).toHaveTextContent(/^áll\?$/);
  expect(within(changes).getByRole('insertion')).toHaveTextContent(/^áll a nagy kocka\?$/);
  expect(within(changes).getByText('Kép címe (angol)')).toBeInTheDocument();
  expect(within(changes).queryByText('Válasz')).not.toBeInTheDocument();

  let promptedOnSave: boolean | undefined;
  assign.mockImplementation(() => { promptedOnSave = leavePrevented(); });
  fireEvent.click(screen.getByRole('button', { name: 'Mentés' }));
  await waitFor(() => { expect(assign).toHaveBeenCalledWith(`/admin/competition/${COMPETITION}?saved=1`); });
  expect(promptedOnSave).toBe(false);
  expect(repo.saveProblem).toHaveBeenLastCalledWith(fixed, { dryRun: false });
});

test('shows the server\'s errors and warnings, and saves nothing while there is an error', async () => {
  vi.spyOn(repo, 'saveProblem').mockResolvedValue({
    ...clean,
    errors: [`feladat ${ID}: a kép címe nem teljes https:// kezdetű cím (hu): „http://durerinfo.hu/kocka.png”`],
    warnings: [`feladat ${ID}: a kép nem a szokásos tárhelyen van (hu): example.org`],
  });
  await renderPage();
  type('Kép címe, magyar (nem kötelező)', 'http://durerinfo.hu/kocka.png');
  next();

  const errors = await screen.findByRole('region', { name: '1 hiba, ezek miatt még nem menthető' });
  expect(within(errors).getByText(/nem teljes https:\/\/ kezdetű cím/)).toBeInTheDocument();
  expect(screen.getByRole('region', { name: '1 figyelmeztetés' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Mentés' })).toBeDisabled();

  fireEvent.click(screen.getByRole('button', { name: 'Vissza: feladat' }));
  expect(field('Kép címe, magyar (nem kötelező)')).toHaveValue('http://durerinfo.hu/kocka.png');
});

test('warns of an image that does not load in the preview, on the form and in the review', async () => {
  await renderPage();
  const [image] = within(screen.getByRole('region', { name: 'Így látja a résztvevő, magyar' })).getAllByRole('img');
  fireEvent.error(image);
  expect(screen.getByText('A kép nem töltődik be a böngészőben.')).toBeInTheDocument();

  type('Szöveg (LaTeX), angol', 'How many cubes?');
  next();
  const warnings = await screen.findByRole('region', { name: '1 figyelmeztetés' });
  expect(within(warnings).getByText('A kép nem töltődik be a böngészőben (magyar): https://durerinfo.hu/kocka.png'))
    .toBeInTheDocument();
  // A warning alone does not stop the save.
  expect(screen.getByRole('button', { name: 'Mentés' })).toBeEnabled();
});

test('keeps the answer editable once a team has started, saying how many have', async () => {
  vi.spyOn(repo, 'getProblem').mockResolvedValue({ ...stored, startedTeams: 2 });
  await renderPage();
  expect(field('Válasz')).toBeEnabled();
  expect(field('Válasz')).toHaveAccessibleDescription('Egész szám 0 és 9999 között. 2 résztvevő már indult a régi válasszal.');
  expect(field('Szöveg (LaTeX), magyar')).toBeEnabled();
});

test('names an answer that is no whole number as it is typed, and on Tovább stays, focusing it', async () => {
  await renderPage();
  type('Válasz', '27,5');
  expect(screen.getByRole('textbox', { name: 'Válasz' })).toHaveAccessibleDescription('Egész számot írj ide.');
  next();
  await waitFor(() => { expect(screen.getByRole('textbox', { name: 'Válasz' })).toHaveFocus(); });
  expect(repo.saveProblem).not.toHaveBeenCalled();
});

test('goes on to the review only once something has changed, and warns before leaving a change', async () => {
  await renderPage();
  const nextButton = screen.getByRole('button', { name: 'Tovább: ellenőrzés' });
  expect(nextButton).toBeDisabled();
  expect(leavePrevented()).toBe(false);
  type('Válasz', '28');
  expect(nextButton).toBeEnabled();
  expect(leavePrevented()).toBe(true);
  type('Válasz', '27');
  expect(nextButton).toBeDisabled();
});

test('edits a problem held in code, saying where the fix goes', async () => {
  vi.spyOn(repo, 'getProblem').mockResolvedValue({ ...stored, storedIn: 'code' });
  await renderPage();
  expect(screen.getByRole('note')).toHaveTextContent('ennek a szervernek az adatbázisába kerül');
  type('Szöveg (LaTeX), magyar', 'Javítva?');
  next();
  await screen.findByRole('region', { name: 'Változások' });
  fireEvent.click(screen.getByRole('button', { name: 'Mentés' }));
  await waitFor(() => { expect(repo.saveProblem).toHaveBeenLastCalledWith(expect.anything(), { dryRun: false }); });
});

describe('a problem the code holds too', () => {
  const card = () => within(screen.getByRole('region', { name: 'Ez a feladat a kódban is megvan' }));

  test('shows the code\'s version beside the one served', async () => {
    const inCode = { ...problem, content: { ...problem.content, en: { problemText: 'How many tiny cubes?' } } };
    vi.spyOn(repo, 'getProblem').mockResolvedValue({ ...stored, storedIn: 'database-overriding-code', inCode });
    await renderPage();
    expect(card().getByText('Szöveg (LaTeX) (angol)')).toBeInTheDocument();
    expect(card().getByRole('deletion')).toHaveTextContent(/^tiny$/);
    expect(card().getByRole('insertion')).toHaveTextContent(/^small$/);
  });

  test('says when the two are the same', async () => {
    vi.spyOn(repo, 'getProblem').mockResolvedValue({ ...stored, inCode: problem });
    await renderPage();
    expect(card().getByText(/^A két változat megegyezik/)).toBeInTheDocument();
  });

  test('offers the code\'s version back, though relays use the problem', async () => {
    vi.spyOn(repo, 'getProblem').mockResolvedValue({ ...stored, storedIn: 'database-overriding-code', inCode: { ...problem, answer: 26 } });
    await renderPage();
    expect(screen.queryByRole('button', { name: 'Törlés' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Visszaállítás a kódból' }));
    const dialog = within(screen.getByRole('dialog', { name: 'A kódban lévő változat visszaállítása' }));
    expect(dialog.getByText(/az ezután induló meccsek a kódban lévőt kapják/)).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: 'Visszaállítás a kódból' }));
    await waitFor(() => { expect(repo.deleteProblem).toHaveBeenCalledWith(ID); });
  });
});

test('opened from no competition, goes back to the competitions tab', async () => {
  await renderPage(null);
  expect(screen.queryByRole('link', { name: '21 online C' })).not.toBeInTheDocument();
  type('Válasz', '28');
  next();
  await screen.findByRole('region', { name: 'Változások' });
  fireEvent.click(screen.getByRole('button', { name: 'Mentés' }));
  await waitFor(() => { expect(assign).toHaveBeenCalledWith('/admin?tab=competitions&saved=1'); });
});

describe('deleting', () => {
  const confirmDelete = () => {
    fireEvent.click(screen.getByRole('button', { name: 'Törlés' }));
    const dialog = screen.getByRole('dialog', { name: 'A feladat törlése' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Törlés' }));
    return dialog;
  };

  test('deletes a problem no relay uses once confirmed, and goes back where it was opened from', async () => {
    vi.spyOn(repo, 'getProblem').mockResolvedValue({ ...stored, uses: [] });
    await renderPage();
    confirmDelete();

    await waitFor(() => { expect(assign).toHaveBeenCalledWith(`/admin/competition/${COMPETITION}`); });
    expect(repo.deleteProblem).toHaveBeenCalledWith(ID);
  });

  test('warns in the dialog that a problem in use is not deleted', async () => {
    await renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'Törlés' }));

    expect(within(screen.getByRole('dialog')).getByText(/^Nem törölhető, amíg ezek a versenyek használják: Gyakorló váltó/))
      .toBeInTheDocument();
  });

  test('offers no delete over an unsaved change', async () => {
    await renderPage();
    type('Válasz', '28');
    expect(screen.queryByRole('button', { name: 'Törlés' })).not.toBeInTheDocument();
  });

  test('offers no delete for a problem held in code', async () => {
    vi.spyOn(repo, 'getProblem').mockResolvedValue({ ...stored, storedIn: 'code' });
    await renderPage();
    expect(screen.queryByRole('button', { name: 'Törlés' })).not.toBeInTheDocument();
  });
});

describe('stepping through the relay', () => {
  // jsdom cannot navigate: the link's own handler runs, the navigation does not.
  const stopNavigation = (event: Event) => { event.preventDefault(); };
  beforeEach(() => { document.addEventListener('click', stopNavigation); });
  afterEach(() => { document.removeEventListener('click', stopNavigation); });

  const steps = () => within(screen.getByRole('navigation', { name: 'Lépés a váltó feladatai között' }));

  test('links the previous and next problem of the relay it was opened from', async () => {
    await renderPage();
    await screen.findByRole('navigation', { name: 'Lépés a váltó feladatai között' });
    expect(steps().getByRole('link', { name: '‹ Előző feladat' }))
      .toHaveAttribute('href', `/admin/problem/${BEFORE}?competition=${COMPETITION}`);
    expect(steps().getByRole('link', { name: 'Következő feladat ›' }))
      .toHaveAttribute('href', `/admin/problem/${AFTER}?competition=${COMPETITION}`);
    expect(steps().getByText('2. / 3')).toBeInTheDocument();
  });

  test('offers no step past the end of the relay', async () => {
    vi.spyOn(repo, 'getCompetition').mockResolvedValue({ ...competition, competition: {
      ...competition.competition, relay: { durationMinutes: 30, problems: [{ problemId: ID, points: 4 }] },
    } });
    await renderPage();
    await screen.findByText('1. / 1');
    expect(steps().getByRole('button', { name: '‹ Előző feladat' })).toBeDisabled();
    expect(steps().getByRole('button', { name: 'Következő feladat ›' })).toBeDisabled();
  });

  test('opened from no competition, offers no steps', async () => {
    await renderPage(null);
    expect(repo.getCompetition).not.toHaveBeenCalled();
    expect(screen.queryByRole('navigation', { name: 'Lépés a váltó feladatai között' })).not.toBeInTheDocument();
  });

  test('keeps the draft across a step, without the leave warning, and gives it back once', async () => {
    await renderPage();
    type('Válasz', '28');
    fireEvent.click(await screen.findByRole('link', { name: 'Következő feladat ›' }));
    expect(leavePrevented()).toBe(false);
    cleanup();

    await renderPage();
    expect(field('Válasz')).toHaveValue('28');
    expect(screen.getByText('● Mentetlen változások')).toBeInTheDocument();
    cleanup();

    await renderPage();
    expect(field('Válasz')).toHaveValue('27');
  });

  test('drops a draft typed over a problem that has been saved since', async () => {
    await renderPage();
    type('Válasz', '28');
    fireEvent.click(await screen.findByRole('link', { name: '‹ Előző feladat' }));
    cleanup();

    vi.spyOn(repo, 'getProblem').mockResolvedValue({ ...stored, problem: { ...problem, answer: 30 } });
    await renderPage();
    expect(field('Válasz')).toHaveValue('30');
  });
});

describe('uploading an image', () => {
  const UPLOADED = 'https://images.example/dev/0123.png';
  const png = () => new File([new Uint8Array(10)], 'abra.png', { type: 'image/png' });
  const choose = (language: 'hu' | 'en', file: File) => {
    fireEvent.change(screen.getByTestId(`image-file-${language}`), { target: { files: [file] } });
  };

  beforeEach(() => {
    vi.spyOn(repo, 'getImageUploadSettings').mockResolvedValue({ enabled: true });
    vi.spyOn(repo, 'uploadImage').mockResolvedValue(UPLOADED);
  });

  it('offers nothing where the server takes no uploads', async () => {
    vi.spyOn(repo, 'getImageUploadSettings').mockResolvedValue({ enabled: false });
    await renderPage();
    await waitFor(() => { expect(repo.getImageUploadSettings).toHaveBeenCalled(); });
    expect(screen.queryByRole('button', { name: 'Kép feltöltése, magyar' })).not.toBeInTheDocument();
  });

  it('puts the URL in every language without an image of its own, and saves nothing', async () => {
    await renderPage();
    await screen.findByRole('button', { name: 'Kép feltöltése, magyar' });
    // The English text has no image yet, so it takes the Hungarian one.
    const file = png();
    choose('hu', file);
    await waitFor(() => { expect(field('Kép címe, magyar (nem kötelező)')).toHaveValue(UPLOADED); });
    expect(repo.uploadImage).toHaveBeenCalledWith(file);
    expect(field('Kép címe, angol (nem kötelező)')).toHaveValue(UPLOADED);
    expect(repo.saveProblem).not.toHaveBeenCalled();
    expect(screen.getByText('● Mentetlen változások')).toBeInTheDocument();
  });

  it('keeps another language\'s own image', async () => {
    await renderPage();
    await screen.findByRole('button', { name: 'Kép feltöltése, angol' });
    choose('en', png());
    await waitFor(() => { expect(field('Kép címe, angol (nem kötelező)')).toHaveValue(UPLOADED); });
    expect(field('Kép címe, magyar (nem kötelező)')).toHaveValue('https://durerinfo.hu/kocka.png');
  });

  it('uploads an image pasted into the card', async () => {
    await renderPage();
    await screen.findByRole('button', { name: 'Kép feltöltése, magyar' });
    fireEvent.paste(field('Szöveg (LaTeX), magyar'), { clipboardData: { files: [png()], types: ['Files'] } });
    await waitFor(() => { expect(field('Kép címe, magyar (nem kötelező)')).toHaveValue(UPLOADED); });
  });

  it('holds the review back until the upload answers', async () => {
    let answer: (url: string) => void = () => undefined;
    vi.spyOn(repo, 'uploadImage').mockReturnValue(new Promise(resolve => { answer = resolve; }));
    await renderPage();
    await screen.findByRole('button', { name: 'Kép feltöltése, magyar' });
    fireEvent.change(field('Válasz'), { target: { value: '31' } });
    const next = screen.getByRole('button', { name: 'Tovább: ellenőrzés' });
    expect(next).toBeEnabled();
    choose('hu', png());
    await waitFor(() => { expect(next).toBeDisabled(); });
    answer(UPLOADED);
    await waitFor(() => { expect(next).toBeEnabled(); });
  });

  it('shows why the server refused it, and keeps the URL', async () => {
    vi.spyOn(repo, 'uploadImage').mockRejectedValue(new I18nError('error.imageUnsafeSvg'));
    await renderPage();
    await screen.findByRole('button', { name: 'Kép feltöltése, magyar' });
    choose('hu', png());
    expect(await screen.findByRole('alert')).toHaveTextContent('error.imageUnsafeSvg');
    expect(field('Kép címe, magyar (nem kötelező)')).toHaveValue('https://durerinfo.hu/kocka.png');
  });
});
