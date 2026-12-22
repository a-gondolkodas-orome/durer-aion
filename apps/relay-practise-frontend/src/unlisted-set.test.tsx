// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import SelectRelayRound from './SelectRound';
import { linkedSet } from './set-link';

// The site may serve no unlisted set at a given time, so one is put in here.
const ID = 'aaaaaaaaaa--szakkor';

vi.mock('./practice-sets', async importOriginal => {
  const original = await importOriginal<typeof import('./practice-sets')>();
  const unlisted = { ...original.practiceSets[0], id: 'aaaaaaaaaa--szakkor', languages: ['hu'],
    metadata: { kind: 'other', label: { hu: 'Szakkör' } } };
  return { ...original, servedSets: [...original.practiceSets, unlisted] };
});
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { resolvedLanguage: 'hu' } }),
}));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));
vi.mock('common-frontend', () => ({ useLogin: () => vi.fn(), useStartRelay: () => vi.fn() }));

const open = (search: string) => {
  window.history.replaceState(null, '', `/valto/${search}`);
  render(<SelectRelayRound/>);
};

it('is found by its link', () => {
  expect(linkedSet('szakkor')?.id).toBe(ID);
});

it('opens chosen by its link, ready to start', () => {
  open('?set=szakkor');

  expect(screen.queryByRole('alert')).toBeNull();
  expect(screen.getByRole('combobox', { name: 'login.otherSetSelector' }).textContent).toContain('Szakkör');
  expect(screen.getByRole('button', { name: 'login.proceedButton' }).hasAttribute('disabled')).toBe(false);
  expect(window.location.search).toBe('?set=szakkor');
});

it.each(['', '?set=20-online-d'])('is not offered at "/valto/%s"', search => {
  open(search);

  const others = screen.queryByRole('combobox', { name: 'login.otherSetSelector' });
  if (others !== null) fireEvent.mouseDown(others);
  expect(screen.queryByText('Szakkör')).toBeNull();
});
