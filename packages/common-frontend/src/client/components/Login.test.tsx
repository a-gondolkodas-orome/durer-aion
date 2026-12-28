// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import '../../common/i18n';
import { ThemeProvider } from '@mui/material/styles';
import { ClientRepoProvider } from '../client-repo-context';
import { MockClientRepository } from '../mock-client-repository';
import { I18nError } from '../utils/i18n-error';
import { Layout } from './Layout';
import { Login } from './Login';

// The backup page's login can take seconds: with nothing shown, a team would submit again.
test('takes no second submit while a login is under way, and is ready again once it fails', async () => {
  const repo = new MockClientRepository();
  let fail!: (error: Error) => void;
  const join = vi.spyOn(repo, 'joinWithCode').mockReturnValue(new Promise((_, reject) => { fail = reject; }));
  render(
    <ThemeProvider theme={{ palette: { primary: { main: '#11009E', contrastText: '#fff' } } }}>
      <ClientRepoProvider value={repo}><Layout><Login/></Layout></ClientRepoProvider>
    </ThemeProvider>
  );
  const button = screen.getByRole('button');

  fireEvent.change(screen.getByRole('textbox'), { target: { value: '123-4567-890' } });
  await act(async () => { fireEvent.click(button); });

  expect(join).toHaveBeenCalledExactlyOnceWith('123-4567-890');
  expect(button).toBeDisabled();
  expect(screen.getByRole('progressbar')).toBeInTheDocument();

  await act(async () => { fail(new I18nError('login.error.wrongid')); });

  expect(button).toBeEnabled();
  expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
});
