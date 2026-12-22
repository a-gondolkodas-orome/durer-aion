// @vitest-environment jsdom
import { act, cleanup, configure, fireEvent, render, screen, waitFor } from '@testing-library/react';
// `toBeInTheDocument` and friends.
import '@testing-library/jest-dom';
import type { PracticeSetDto } from 'common-frontend';
import { forgetTeamState } from 'common-frontend';
import { I18nError, setLocalStorageNamespace } from 'common-frontend/core';
import { SWRConfig } from 'swr';
import { practiceApp } from './PracticeApp';
import { getPracticeSet } from './teacher-repository';

// A practice link's page (#573) with the real relay and judge behind it: only
// the server's answer is made up.
// The judge takes half a second over each move, so on a loaded machine the
// default second is too short to wait for one, and vitest's five for a relay.
configure({ asyncUtilTimeout: 5_000 });
vi.setConfig({ testTimeout: 30_000 });

vi.mock('./teacher-repository', () => ({ getPracticeSet: vi.fn() }));

const set: PracticeSetDto = {
  competition: {
    id: 'aaaaaaaaaa--szakkor', languages: ['hu'], byOrganisers: false,
    relay: { durationMinutes: 45, problemPoints: [3, 4] },
    metadata: { kind: 'other', label: { hu: 'Szakkör' } },
  },
  problems: [
    { problemText: { hu: 'Mennyi 3 + 4?' }, answer: 7, points: 3, url: { hu: '' } },
    { problemText: { hu: 'Mennyi 5 + 6?' }, answer: 11, points: 4, url: { hu: '' } },
  ],
};

beforeEach(() => {
  localStorage.clear();
  forgetTeamState();
  vi.mocked(getPracticeSet).mockResolvedValue(set);
});

afterEach(() => {
  setLocalStorageNamespace('');
});

/** The page as a browser opens it, what it saved before kept. */
function open(token = 'a-token') {
  cleanup();
  forgetTeamState();
  const PracticeApp = practiceApp(token);
  render(<SWRConfig value={{ provider: () => new Map() }}><PracticeApp/></SWRConfig>);
}

// The form is read-only while the judge has the turn. Formik submits
// asynchronously; act waits for it to settle.
async function answer(value: number) {
  await waitFor(() => { expect(screen.getByRole('textbox')).not.toHaveAttribute('readonly'); });
  await act(async () => {
    fireEvent.change(screen.getByRole('textbox'), { target: { value: String(value) } });
  });
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Küldés' }));
  });
}

test('plays the teacher\'s relay to its end, tells the score, and starts it anew', async () => {
  open();
  expect(await screen.findByRole('heading', { name: 'Szakkör' })).toBeInTheDocument();
  expect(getPracticeSet).toHaveBeenCalledWith('a-token');
  expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex');

  fireEvent.click(screen.getByRole('button', { name: 'Indítás' }));
  expect(await screen.findByText('Mennyi 3 + 4?')).toBeInTheDocument();
  await answer(7);
  expect(await screen.findByText('Mennyi 5 + 6?')).toBeInTheDocument();
  await answer(12);
  await answer(11);
  fireEvent.click(await screen.findByRole('button', { name: 'Vissza a kezdőlapra' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Legutóbbi eredményed: 6 / 7 pont');

  fireEvent.click(screen.getByRole('button', { name: 'Újrakezdés' }));
  expect(await screen.findByText('Mennyi 3 + 4?')).toBeInTheDocument();
});

test('carries a started relay on after a reload, unless the teacher has changed the set', async () => {
  open();
  fireEvent.click(await screen.findByRole('button', { name: 'Indítás' }));
  await screen.findByText('Mennyi 3 + 4?');
  await answer(7);
  await screen.findByText('Mennyi 5 + 6?');

  open();
  expect(await screen.findByText('Mennyi 5 + 6?')).toBeInTheDocument();

  vi.mocked(getPracticeSet).mockResolvedValue({ ...set, problems: set.problems.slice(0, 1) });
  open();
  expect(await screen.findByRole('button', { name: 'Indítás' })).toBeInTheDocument();
});

test('keeps each link\'s relay apart', async () => {
  open();
  fireEvent.click(await screen.findByRole('button', { name: 'Indítás' }));
  await screen.findByText('Mennyi 3 + 4?');
  open('another-token');
  expect(await screen.findByRole('button', { name: 'Indítás' })).toBeInTheDocument();
});

test('can be given up mid-relay, back to the start', async () => {
  open();
  fireEvent.click(await screen.findByRole('button', { name: 'Indítás' }));
  await screen.findByText('Mennyi 3 + 4?');
  fireEvent.click(screen.getByRole('button', { name: 'Gyakorlás abbahagyása' }));
  expect(await screen.findByRole('button', { name: 'Indítás' })).toBeInTheDocument();
});

test('says a link turned off is not valid', async () => {
  vi.mocked(getPracticeSet).mockRejectedValue(new I18nError('error.unexpected', { code: 'UNKNOWN_PRACTICE_LINK' }));
  open();
  expect(await screen.findByRole('status')).toHaveTextContent(/^Ez a link nem érvényes/);
});
