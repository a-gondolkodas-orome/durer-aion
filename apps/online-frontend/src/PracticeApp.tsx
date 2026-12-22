import { ThemeProvider } from '@mui/material/styles';
import { PracticePage } from 'common-frontend';
import { setLocalStorageNamespace } from 'common-frontend/core';
import { relayStrategy } from 'game/relay-judge';
import { getPracticeSet } from './teacher-repository';
import { theme } from './theme';

/// The page of a teacher's practice link (#573), the one place of this app
/// that names the judge (eslint.config.mjs): the relay is played with no
/// server, its problems and answers coming with the link. Built once per page
/// load (index.tsx), each link's saved relay kept apart from any other's and
/// from the app's own keys.
export function practiceApp(token: string) {
  setLocalStorageNamespace(`gyakorlo/${token}`);
  const getSet = () => getPracticeSet(token);
  return function PracticeApp() {
    return (
      <ThemeProvider theme={theme}>
        <PracticePage getPracticeSet={getSet} judgeOf={relayStrategy} gitCommitHash={import.meta.env.VITE_GIT_COMMIT_HASH}/>
      </ThemeProvider>
    );
  };
}
