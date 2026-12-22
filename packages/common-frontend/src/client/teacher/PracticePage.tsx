import { Button, Container, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Stack } from '@mui/system';
import type { BotStrategy, MyGameState as RelayGameState, RelayJudgeProblem, RelayMoveArgs } from 'game';
import i18next from 'i18next';
import { useSnackbar } from 'notistack';
import { useEffect, useMemo } from 'react';
import { localizeLabel } from 'schemas';
import useSWR from 'swr';
import { LocalRelayRepository, localRelayClient } from '../../local-relay';
import { ClientRepoProvider } from '../client-repo-context';
import { cardButtonSx } from '../components/card';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { Header, PAGE_MAX_WIDTH } from '../components/Header';
import { Layout } from '../components/Layout';
import { Loading } from '../components/Loading';
import { LoginLayout } from '../components/LoginLayout';
import { SiteFooter } from '../components/SiteFooter';
import { GameProvider } from '../components/teamstates/GameContext';
import { InProgressRelay } from '../components/teamstates/InProgressRelay';
import { Relay } from '../components/teamstates/Relay';
import type { PracticeSetDto } from '../dto/TeamStateDto';
import { LoadTeamState, useLogin, useLogout, useStartRelay, useTeamState } from '../hooks/user-hooks';
import { useErrorMessage } from '../utils/error-message';
import { I18nError } from '../utils/i18n-error';
import { perStoredSession } from '../utils/stored-session';
import { Notice } from './Notice';

// A practice link's page, /gyakorlo/<token> (#573): a teacher's relay played
// in the browser as the relay practice site plays its banks, at any time and
// any number of times, with no team. Hungarian only, as a teacher's relay is.

export interface PracticePageProps {
  getPracticeSet: () => Promise<PracticeSetDto>;
  /** `relayStrategy`, which the app hands over since this package does not
   *  import the judge (`LocalRelayOptions.judge`). */
  judgeOf: (problems: RelayJudgeProblem[]) => BotStrategy<RelayGameState, RelayMoveArgs>;
  gitCommitHash: string;
}

export function PracticePage({ getPracticeSet, judgeOf, gitCommitHash }: PracticePageProps) {
  useEffect(() => {
    void i18next.changeLanguage('hu');
  }, []);
  return (
    <Layout>
      {/* Whoever has the link may play it, but no search engine lists it. */}
      <meta name="robots" content="noindex"/>
      <ErrorBoundary>
        <PracticeLoader getPracticeSet={getPracticeSet} judgeOf={judgeOf}/>
      </ErrorBoundary>
      <SiteFooter gitCommitHash={gitCommitHash} trackingNote={false}/>
    </Layout>
  );
}

function PracticeLoader({ getPracticeSet, judgeOf }: Pick<PracticePageProps, 'getPracticeSet' | 'judgeOf'>) {
  const errorMessage = useErrorMessage();
  // Fetched once: an edit of the teacher's must not change the set under a
  // relay being played.
  const { data, error } = useSWR('teacher/practice', getPracticeSet,
    { revalidateOnFocus: false, revalidateOnReconnect: false, shouldRetryOnError: false });
  if (error !== undefined) {
    return <Notice title="A gyakorlás nem nyílt meg">
      {error instanceof I18nError && error.code === 'UNKNOWN_PRACTICE_LINK'
        ? 'Ez a link nem érvényes: lehet, hogy hiányosan másoltad be, vagy a tanárod már kikapcsolta. Kérdezd meg tőle.'
        : errorMessage(error)}
    </Notice>;
  }
  if (data === undefined) return <Loading/>;
  return <PracticeSet set={data} judgeOf={judgeOf}/>;
}

/** The id a set's relay is stored under: another one once the teacher changes
 *  the set, so that a match saved with the old problems is not carried on by a
 *  judge holding the new ones. A plain string hash: a clash only between two
 *  versions of one set would matter. */
export function practiceSetId({ competition, problems }: PracticeSetDto): string {
  const text = JSON.stringify([competition.relay?.durationMinutes, problems]);
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (Math.imul(hash, 31) + text.charCodeAt(i)) | 0;
  return (hash >>> 0).toString(36);
}

function PracticeSet({ set, judgeOf }: { set: PracticeSetDto, judgeOf: PracticePageProps['judgeOf'] }) {
  const { repository, RelayClient } = useMemo(() => {
    const setId = practiceSetId(set);
    const durationMinutes = set.competition.relay?.durationMinutes;
    const repository = new LocalRelayRepository({ durationMinutes: id => id === setId ? durationMinutes : undefined });
    const clientOf = perStoredSession(() => localRelayClient({
      gameName: `relay_${setId}`,
      board: InProgressRelay,
      judge: judgeOf(set.problems),
      durationMinutes,
      onReport: report => { repository.handleGameReport(report); },
    }));
    const RelayClient = () => {
      const Client = clientOf(setId);
      return <Client/>;
    };
    return { repository, RelayClient };
  }, [set, judgeOf]);
  return (
    <GameProvider value={{ RelayClient }}>
      <ClientRepoProvider value={repository}>
        <LoadTeamState/>
        <PracticeScreens set={set}/>
      </ClientRepoProvider>
    </GameProvider>
  );
}

function PracticeScreens({ set }: { set: PracticeSetDto }) {
  const { metadata } = set.competition;
  const title = (metadata.kind === 'other' ? localizeLabel(metadata.label, 'hu') : undefined) ?? 'Váltó';
  const stored = useTeamState();
  // One stored with the set as it was before the teacher changed it reads as none.
  const state = stored?.teamName === practiceSetId(set) ? stored : stored === undefined ? undefined : null;
  const playing = state?.pageState === 'RELAY';
  useEffect(() => {
    document.title = `${title} – gyakorlás`;
  }, [title]);
  return <>
    <Header teamName={playing ? title : null} leaveLabel="Gyakorlás abbahagyása" compact={playing}
      heading={{ title: i18next.t('header.titlePlain'), subtitle: 'Gyakorlás' }}/>
    {/* `maxWidth={false}`: see the same Container in `Main` */}
    <Container maxWidth={false} disableGutters sx={{ position: 'relative', paddingBottom: '50px', maxWidth: `${PAGE_MAX_WIDTH}px` }}>
      {state && playing && <Relay state={state}/>}
      {state !== undefined && !playing &&
        <PracticeStart set={set} title={title} lastScore={state?.relayMatch.state === 'FINISHED' ? state.relayMatch.score : undefined}/>}
    </Container>
  </>;
}

function PracticeStart(props: { set: PracticeSetDto, title: string, lastScore?: number }) {
  const { problems, competition } = props.set;
  const login = useLogin();
  const logout = useLogout();
  const startRelay = useStartRelay();
  const errorMessage = useErrorMessage();
  const { enqueueSnackbar } = useSnackbar();
  const theme = useTheme();
  const maxPoints = problems.reduce((sum, { points }) => sum + points, 0);

  const start = async () => {
    try {
      // The last run goes first, its saved match with it, so this one starts anew.
      await logout();
      await login(practiceSetId(props.set));
      await startRelay();
    } catch (e: unknown) {
      enqueueSnackbar(errorMessage(e), { variant: 'error' });
    }
  };

  return (
    <LoginLayout>
      <Stack sx={{ gap: '16px' }} data-testid="practiceStart">
        <Typography component="h1" sx={{ fontSize: { xs: '2rem', sm: '2.5rem' }, fontWeight: 800, lineHeight: 1.1 }}>
          {props.title}
        </Typography>
        <Typography sx={{ fontSize: '1.1rem' }}>
          Gyakorló váltó: {problems.length} feladat, {competition.relay?.durationMinutes} perc. Az óra az indításkor indul.
        </Typography>
        <Typography>
          A feladatokat egymás után kapod meg, mindegyikre háromszor válaszolhatsz, egyre kevesebb pontért. Bármikor
          abbahagyhatod és újrakezdheted. Az eredményedet csak te látod, ezen az eszközön.
        </Typography>
        {props.lastScore !== undefined && <Typography role="status" sx={{ fontSize: '1.1rem', fontWeight: 600 }}>
          Legutóbbi eredményed: {props.lastScore} / {maxPoints} pont
        </Typography>}
        <Button variant="contained" disableElevation sx={cardButtonSx(theme)} onClick={() => { void start(); }}>
          {props.lastScore === undefined ? 'Indítás' : 'Újrakezdés'}
        </Button>
      </Stack>
    </LoginLayout>
  );
}
