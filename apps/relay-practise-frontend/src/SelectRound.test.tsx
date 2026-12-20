// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import SelectRelayRound from './SelectRound';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { resolvedLanguage: 'hu' } }),
}));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));
vi.mock('common-frontend', () => ({ useLogin: () => vi.fn(), useStartRelay: () => vi.fn() }));

const open = (search: string) => {
  window.history.replaceState(null, '', `/valto/${search}`);
  render(<SelectRelayRound/>);
};

const proceed = () => screen.getByRole('button', { name: 'login.proceedButton' });

it('opens with the set a link names chosen, ready to start', () => {
  open('?set=20-online-d');

  expect(screen.getByRole('combobox', { name: 'login.categorySelector' }).textContent).toContain('D');
  expect(screen.getByRole('combobox', { name: 'login.roundTypeSelector' }).textContent).toContain('login.roundType.online');
  expect(screen.getByRole('combobox', { name: 'login.yearSelector' }).textContent).toContain('login.yearOption');
  expect(proceed().hasAttribute('disabled')).toBe(false);
  expect(window.location.search).toBe('?set=20-online-d');
});

it("shows a link naming the whole id by the set's slug", () => {
  open('?set=u4lw7pcca1--20-online-d');

  expect(proceed().hasAttribute('disabled')).toBe(false);
  expect(window.location.search).toBe('?set=20-online-d');
});

it('says so for a set the site does not list, and drops it from the address', () => {
  open('?set=99-online-z&lang=hu');

  expect(screen.getByRole('alert').textContent).toContain('login.unknownSet');
  expect(proceed().hasAttribute('disabled')).toBe(true);
  expect(window.location.search).toBe('?lang=hu');
});

it('opens with nothing chosen and no notice without a link', () => {
  open('');

  expect(screen.queryByRole('alert')).toBeNull();
  expect(proceed().hasAttribute('disabled')).toBe(true);
  expect(window.location.search).toBe('');
});
