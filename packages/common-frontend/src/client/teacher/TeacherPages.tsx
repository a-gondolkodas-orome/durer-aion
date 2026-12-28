import { Button, Link, Tab, Table, TableBody, TableCell, TableHead, TableRow, Tabs, Typography } from '@mui/material';
import { Stack } from '@mui/system';
import { useSnackbar } from 'notistack';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { EditorRepoProvider, useTeacherRepo } from '../client-repo-context';
import { AdminAreaProvider, TEACHER_AREA, useAdminPaths } from '../components/admin-area';
import { CompetitionEditPage, NewCompetitionPage } from '../components/CompetitionEditPage';
import { CompetitionPage } from '../components/CompetitionPage';
import { CompetitionPageLink, CopyableText, competitionTitle } from '../components/CompetitionTable';
import { ConfirmDialog, type ConfirmDialogInterface } from '../components/ConfirmDialog';
import { useSavedNotice } from '../components/EditPageParts';
import { type HeaderAccount, useOfferHeaderAccount } from '../components/header-account';
import { AdminPage } from '../components/AdminPage';
import { pageSx } from '../components/adminStyles';
import { Loading } from '../components/Loading';
import { TableFrame } from '../components/TableFrame';
import { ProblemEditPage } from '../components/ProblemEditPage';
import type { TeacherDto } from '../dto/TeamStateDto';
import { useCompetitions } from '../hooks/user-hooks';
import { I18nError, errorMessage as messageOf } from '../utils/i18n-error';
import { useErrorMessage } from '../utils/error-message';
import { panelProps, tabFromUrl, tabProps, tabToUrl } from '../components/url-tab';
import { NewProblemPage } from './NewProblemPage';
import { Notice } from './Notice';
import { PracticeLinkCell } from './PracticeLinkCell';
import { usePracticeSwitch } from './practice-switch';
import { SharingSection } from './SharingSection';
import { TeacherGuide } from './TeacherGuide';
import { TeacherProblems } from './TeacherProblems';
import { teacherSession } from './teacher-session';
import { TeacherTeams } from './TeacherTeams';

// A teacher's own pages, /tanar (#573): their competitions, made and changed
// with the organisers' editors, which write through the teacher's routes and
// link within /tanar (`TEACHER_AREA`). The page opens with the link an
// organiser issued, `/tanar#<token>`, and a session cookie keeps it open after.
// Written in Hungarian only, as the admin page is.

/** What the address opens, as `adminPath` in Main.tsx reads it. */
export interface TeacherPath {
  competitionId?: string, edit?: true, problemId?: string, newCompetition?: true, newProblem?: true,
}

export function TeacherPages(props: TeacherPath) {
  return <AdminPage><TeacherSession {...props}/></AdminPage>;
}

function TeacherSession(props: TeacherPath) {
  const repo = useTeacherRepo();
  const errorMessage = useErrorMessage();
  // Fetched once: the link's token is taken off the address on the first call.
  const { data: teacher, error } = useSWR('teacher/me', () => teacherSession(repo),
    { revalidateOnFocus: false, revalidateOnReconnect: false, shouldRetryOnError: false });
  useOfferHeaderAccount(useTeacherAccount(teacher ?? null));

  if (error !== undefined) {
    return <Notice title="A tanári oldal nem nyílt meg">
      {error instanceof I18nError && error.code === 'UNKNOWN_TEACHER_LINK'
        ? 'Ez a link nem érvényes: lehet, hogy a szervezők újat adtak helyette, vagy visszavonták. Kérj újat tőlük.'
        : errorMessage(error)}
    </Notice>;
  }
  if (teacher === undefined) return <Loading/>;
  if (teacher === null) {
    return <Notice title="Tanári oldal">
      A tanári oldal a szervezőktől kapott linkkel nyílik meg. Ha nincs meg, vagy már nem működik, kérj újat tőlük.
    </Notice>;
  }
  return (
    <AdminAreaProvider value={TEACHER_AREA}>
      <EditorRepoProvider value={repo}>
        <Stack data-testid="teacherRoot">
          <TeacherRoute {...props}/>
        </Stack>
      </EditorRepoProvider>
    </AdminAreaProvider>
  );
}

/// The teacher the header names, its logout ending their session as a team's
/// does theirs; null while no teacher is logged in. Stable while the teacher
/// is, as the header's offer asks.
function useTeacherAccount(teacher: TeacherDto | null): HeaderAccount | null {
  const repo = useTeacherRepo();
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  return useMemo(() => teacher === null ? null : {
    name: teacher.name,
    logout: async () => {
      try {
        await repo.logout();
        window.location.assign(TEACHER_AREA.base);
      } catch (e: unknown) {
        enqueueSnackbar(messageOf(e, t), { variant: 'error' });
      }
    },
  }, [teacher, repo, t, enqueueSnackbar]);
}

/// The page the address opens, laid out as the admin page's.
function TeacherRoute(path: TeacherPath) {
  if (path.newCompetition) return <NewCompetitionPage/>;
  if (path.newProblem) return <NewProblemPage/>;
  if (path.problemId !== undefined) return <ProblemEditPage competitionId={path.competitionId} problemId={path.problemId}/>;
  if (path.competitionId !== undefined) {
    return path.edit ? <CompetitionEditPage competitionId={path.competitionId}/>
      : <CompetitionPage competitionId={path.competitionId}
        beforeSettings={<SharingSection competitionId={path.competitionId}/>}/>;
  }
  return <TeacherHome/>;
}

const TABS = ['competitions', 'problems', 'participants'] as const;
type TeacherTab = typeof TABS[number];

/// The teacher's competitions, with what can be done here and the button making
/// a new one, their problems, and their teams.
function TeacherHome() {
  useSavedNotice();
  const errorMessage = useErrorMessage();
  const getCompetitions = useCompetitions();
  const paths = useAdminPaths();
  const { data, error, mutate } = useSWR('team/admin/competitions', getCompetitions);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogInterface | null>(null);
  const { turnOn } = usePracticeSwitch((id, { token }) =>
    mutate(list => list?.map(each => each.id === id ? { ...each, practiceToken: token } : each), { revalidate: false }));
  const [tab, setTab] = useState<TeacherTab>(() => tabFromUrl(TABS));
  if (error !== undefined) return <Typography role="alert" color="error" sx={pageSx}>{errorMessage(error)}</Typography>;
  if (data === undefined) return <Loading/>;
  return (
    // No gap: the panels of the closed tabs would add theirs above the open one.
    <Stack data-testid="teacherHome">
      <ConfirmDialog confirmDialog={confirmDialog} setConfirmDialog={setConfirmDialog}/>
      <Tabs
        value={tab}
        onChange={(_, value: TeacherTab) => { setTab(value); tabToUrl(TABS, value); }}
        sx={{ borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab label="Feladatsorok" {...tabProps('teacher', 'competitions')}/>
        <Tab label="Feladataim" {...tabProps('teacher', 'problems')}/>
        <Tab label="Résztvevők" {...tabProps('teacher', 'participants')}/>
      </Tabs>
      <Stack {...panelProps('teacher', 'competitions', tab)}>
        <Stack sx={pageSx}>
          <TeacherGuide open={data.length === 0}/>
          <Stack sx={{ flexDirection: 'row' }}>
            <Button variant="contained" href={paths.newCompetition}>+ Új feladatsor</Button>
          </Stack>
          {data.length > 0 &&
            <TableFrame>
              <Table size="small" aria-label="Feladatsoraim">
                <TableHead>
                  <TableRow>
                    <TableCell>Feladatsor</TableCell>
                    <TableCell>Azonosító</TableCell>
                    <TableCell>Gyakorlás</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[...data].sort((a, b) => competitionTitle(a).localeCompare(competitionTitle(b), 'hu')).map(each => (
                    <TableRow key={each.id}>
                      <TableCell>
                        <Stack sx={{ flexDirection: 'row', alignItems: 'center', gap: '4px' }}>
                          <CompetitionPageLink id={each.id} title={competitionTitle(each)}/>
                          <Link href={paths.competition(each.id)}>{competitionTitle(each)}</Link>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: '13px' }}><CopyableText text={each.id}/></TableCell>
                      <TableCell>
                        <PracticeLinkCell name={competitionTitle(each)} token={each.practiceToken ?? null}
                          onTurnOn={() => { setConfirmDialog(turnOn(each.id, competitionTitle(each))); }}/>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableFrame>}
        </Stack>
      </Stack>
      <Stack {...panelProps('teacher', 'problems', tab)}>
        <Stack sx={pageSx}><TeacherProblems/></Stack>
      </Stack>
      <Stack {...panelProps('teacher', 'participants', tab)}>
        <Stack sx={pageSx}><TeacherTeams competitions={data}/></Stack>
      </Stack>
    </Stack>
  );
}
