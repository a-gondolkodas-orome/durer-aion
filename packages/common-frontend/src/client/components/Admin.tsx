import { Stack } from '@mui/system';
import { useAddMinutes, useAll, useCompetitions, useTeachers } from '../hooks/user-hooks';
import { Box, Button, Dialog, Tab, Tabs, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { Fragment, ReactNode, useState } from 'react';
import useSWR from 'swr';
import { DataGrid, ExportCsv, QuickFilter, QuickFilterControl, Toolbar } from '@mui/x-data-grid';
import { TeamModelDto } from '../dto/TeamStateDto';
import { TEAM_DIALOG_TITLE_ID, TeamDetailDialog } from './TeamDetailDialog';
import { ImportExport } from './ImportExport';
import { CompetitionPageLink, CompetitionTable, competitionTitle } from './CompetitionTable';
import { CompetitionPage } from './CompetitionPage';
import { CompetitionEditPage, NewCompetitionPage } from './CompetitionEditPage';
import { ProblemEditPage } from './ProblemEditPage';
import { useSavedNotice } from './EditPageParts';
import Form from './form';
import { ErrorMessage, Field } from 'formik';
import { useTheme } from '@mui/material/styles';
import { useSnackbar } from 'notistack';
import { ConfirmDialogInterface, ConfirmDialog, formatMinutes } from './ConfirmDialog';
import * as Yup from 'yup';
import { MAX_ADDED_MINUTES } from 'schemas';
import { alpha } from '@mui/system'
import { FieldProps } from "formik"
import { useErrorMessage } from '../utils/error-message';
import { TeachersTab } from '../teacher/TeachersTab';
import { BORDER, MUTED } from './adminStyles';

declare module '@mui/x-data-grid' {
  interface ToolbarPropsOverrides {
    onOpenExport?: () => void;
  }
}

/// The list's CSV is the grid as it stands, filter included, and holds no
/// login secret: the ID column, which is the session cookie's value, is left
/// out. Every secret leaves the page through the Import/export tab, which this
/// points to.
function TeamsToolbar(props: { onOpenExport?: () => void }) {
  return (
    <Toolbar>
      <QuickFilter>
        <QuickFilterControl placeholder="Keresés (pl. csapatnév)" size="small"/>
      </QuickFilter>
      <ExportCsv
        // allColumns so a column hidden by default is still in the file; the
        // button columns opt out with disableExport.
        options={{ fileName: 'durer-csapatok', utf8WithBom: true, allColumns: true }}
      >
        Letöltés CSV-ként
      </ExportCsv>
      <Button size="small" onClick={props.onOpenExport}>
        Belépőkódokkal: Import/export fül
      </Button>
    </Toolbar>
  );
}

// What the states mean is on MatchStatus in the `schemas` package.
const MATCH_STATE_DESCRIPTION = 'NOT STARTED: még nem kezdte el. IN PROGRESS: fut, időt lehet hozzáadni. FINISHED: nem indíthatja újra, de a pontszáma még nőhet.';

// The open tab is kept in `?tab=`, so a reload or a shared link opens the same
// one. Anything else in it is read as the default.
const TABS = ['teams', 'competitions', 'stats', 'import-export', 'teachers'] as const;
type AdminTab = typeof TABS[number];

function tabFromUrl(): AdminTab {
  const tab = new URLSearchParams(window.location.search).get('tab');
  return TABS.find(it => it === tab) ?? 'teams';
}

function tabToUrl(tab: AdminTab) {
  const url = new URL(window.location.href);
  if (tab === 'teams') {
    url.searchParams.delete('tab');
  } else {
    url.searchParams.set('tab', tab);
  }
  window.history.replaceState(window.history.state, '', url);
}

// Every panel stays mounted, so the grid keeps its filter, sort and page — and
// the import the join codes it holds — while another tab is open. Not
// `display: none`: the DataGrid measures its parent on every resize, and a zero
// width logs an error and lays it out for 0px.
const panelProps = (panel: AdminTab, open: AdminTab) => ({
  role: 'tabpanel',
  id: `admin-panel-${panel}`,
  'aria-labelledby': `admin-tab-${panel}`,
  sx: panel === open ? {} : { visibility: 'hidden', height: 0, overflow: 'hidden' },
});

export function Admin(props: {
  teamId?: string, competitionId?: string, edit?: true, problemId?: string, newCompetition?: true,
}) {
  if (props.newCompetition) return <NewCompetitionPage/>;
  if (props.problemId !== undefined) return <ProblemEditPage competitionId={props.competitionId} problemId={props.problemId}/>;
  if (props.competitionId === undefined) return <AdminTabs teamId={props.teamId}/>;
  return props.edit ? <CompetitionEditPage competitionId={props.competitionId}/>
    : <CompetitionPage competitionId={props.competitionId}/>;
}

function AdminTabs(props: { teamId?: string }) {
  const errorMessage = useErrorMessage();
  const theme = useTheme();
  const getAll = useAll();
  const addMinutes = useAddMinutes();
  const { enqueueSnackbar } = useSnackbar();
  useSavedNotice();
  const { data, mutate } = useSWR("users/all", getAll)
  const getCompetitions = useCompetitions();
  const { data: competitions, mutate: refetchCompetitions } = useSWR('team/admin/competitions', getCompetitions);
  const [selectedRow, setSelectedRow] = useState<TeamModelDto | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogInterface | null>(null);
  // Null on a server without teacher accounts (#573), which has no Tanárok tab.
  const getTeachers = useTeachers();
  const { data: teachers, mutate: refetchTeachers } = useSWR('team/admin/teachers', getTeachers);
  const [tab, setTab] = useState<AdminTab>(tabFromUrl);
  // Until the teachers load, or on a server without them, their tab is not there to show.
  const shownTab = tab === 'teachers' && !teachers ? 'teams' : tab;
  const openTab = (next: AdminTab) => {
    setTab(next);
    tabToUrl(next);
  };

  const teamFromPath = props.teamId ? data?.find(d => d.teamId === props.teamId) ?? null : null;
  // Until the list loads it is not known whether the path names a team, so
  // neither the team nor the tabs show; an unknown team falls back to the list.
  const teams = teamFromPath ? undefined : data;
  // A team's competition by name; one the server no longer has, by its id.
  const titles = new Map((competitions ?? []).map(it => [it.id, competitionTitle(it)]));
  const titleOf = (competitionId: string) => titles.get(competitionId) ?? competitionId;
  const teamCounts = new Map<string, number>();
  for (const { competitionId = '' } of teams ?? []) {
    teamCounts.set(competitionId, (teamCounts.get(competitionId) ?? 0) + 1);
  }

  return (
    <Stack sx={{
      display: 'flex',
      height: '100%',
      paddingLeft: {
        xs: '10px',
        lg: 0
      },
      paddingRight: {
        xs: '10px',
        md: 0
      },
      backgroundColor: alpha(theme.palette.background.paper, theme.palette.background.paperOpacity),
    }} data-testid="adminRoot">
      <Dialog
        maxWidth={false}
        slotProps={{ paper: {
          sx: {
            marginLeft: {
              xs: 0,
              md: '32px'
            },
            marginRight: {
              xs: 0,
              md: '32px'
            },
            maxWidth: {
              xs: '100%',
              md: 'calc(100% - 64px)'
            },
          }
        } }}
        aria-labelledby={TEAM_DIALOG_TITLE_ID}
        open={
          selectedRow != null
        } onClose={() => {
            setSelectedRow(null);
           }}>
          {selectedRow && <TeamDetailDialog data={selectedRow} setConfirmDialog={setConfirmDialog}/>}
      </Dialog>
      <ConfirmDialog confirmDialog={confirmDialog}  setConfirmDialog={setConfirmDialog}/>
      {/* A team's own tab is titled with the team's name, by the dialog. */}
      {!teamFromPath && <Stack sx={{ fontSize: "32px", textAlign: "center" }}>Admin felület</Stack>}
      {teamFromPath && <TeamDetailDialog data={teamFromPath} setConfirmDialog={setConfirmDialog} page/>}
      {teams && <>
      <Tabs
        value={shownTab}
        onChange={(_, value: AdminTab) => { openTab(value); }}
        sx={{ borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab label="Csapatok" value="teams" id="admin-tab-teams" aria-controls="admin-panel-teams"/>
        <Tab label="Versenyek" value="competitions" id="admin-tab-competitions" aria-controls="admin-panel-competitions"/>
        <Tab label="Statisztika" value="stats" id="admin-tab-stats" aria-controls="admin-panel-stats"/>
        <Tab label="Import/export" value="import-export" id="admin-tab-import-export" aria-controls="admin-panel-import-export"/>
        {teachers && <Tab label="Tanárok" value="teachers" id="admin-tab-teachers" aria-controls="admin-panel-teachers"/>}
      </Tabs>
      <Stack {...panelProps('teams', shownTab)}>
        <Stack sx={{ height: "635px" }}>
          <DataGrid columns={[
            {
              field: 'id',
              headerName: 'ID',
              width: 75,
              editable: false,
              // The team's GUID is its session cookie's value (team_view.ts).
              disableExport: true,
            },
            {
              field: 'teamName',
              headerName: 'Csapatnév',
              width: 200,
              editable: false,
            },
            {
              field: 'competitionTitle',
              headerName: 'Verseny',
              width: 160,
              editable: false,
            },
            {
              field: 'pageState',
              headerName: 'Állapot',
              description: 'Melyik oldalt látja a csapat: DISCLAIMER, HOME, RELAY vagy STRATEGY. A játék oldalán a vége után is ott marad, amíg vissza nem lép.',
              width: 150,
              editable: false,
            },
            {
              field: 'other',
              headerName: 'Egyéb',
              description: 'Az importált szervezői megjegyzések, és amit a rendszer fűz hozzájuk: te[<meccs>]:<perc> minden hozzáadott percnél, prevrelayid: / prevstratid: minden reset után. Alapból rejtett, de a CSV-ben benne van.',
              width: 250,
              editable: false,
            },
            {
              field: 'relayMatchState',
              headerName: 'Relay',
              description: MATCH_STATE_DESCRIPTION,
              width: 120,
              editable: false,
            },
            {
              field: 'strategyMatchState',
              headerName: 'Strategy',
              description: MATCH_STATE_DESCRIPTION,
              width: 120,
              editable: false,
            },
            {
              field: 'view',
              width: 170,
              headerName: '',
              disableExport: true,
              renderCell: (renderData) => {
                return (
                  <Button
                    color='primary'
                    variant='contained'
                    onClick={() => {setSelectedRow(renderData.row)}}>
                      Szerkesztés
                  </Button>
                )
              }
            },
            {
              field: 'view_tab',
              width: 170,
              headerName: '',
              disableExport: true,
              renderCell: (renderData) => {
                return (
                  <Button
                    color='primary'
                    variant='contained'
                    onClick={() => {
                      window.open("/admin/" + renderData.row.teamId, '_blank', 'noopener,noreferrer')
                    }}>
                      + új tab
                  </Button>
                )
              }
            }
          ]}
          rows={teams.map((a) => {
            return {
              id: a.teamId,
              relayMatchState: a.relayMatch.state,
              strategyMatchState: a.strategyMatch.state,
              competitionTitle: titleOf(a.competitionId ?? ''),
              ...a,
            };
          })}
          initialState={{
            pagination: {
              paginationModel: {
                pageSize: 10,
              },
            },
            columns: {
              columnVisibilityModel: {
                other: false,
              },
            },
          }}
          pageSizeOptions={[10, 25, 50]}
          showToolbar
          slots={{ toolbar: TeamsToolbar }}
          slotProps={{ toolbar: { onOpenExport: () => { openTab('import-export'); } } }}
          sx={{
            height: "auto",
          }}
          />
        </Stack>
        <Stack sx={{
          margin: '16px 0',
          padding: { xs: '14px 16px', md: '16px 24px' },
          gap: '6px',
          backgroundColor: '#fff',
          border: `1px solid ${BORDER}`,
          borderRadius: '12px',
        }}>
          <Form
          initialValues={{ time: '' }}
          validationSchema={Yup.object().shape({
            time: Yup.number()
              .integer('Egész számot kell írni')
              .min(-MAX_ADDED_MINUTES, `Legalább -${MAX_ADDED_MINUTES} lehet`)
              .max(MAX_ADDED_MINUTES, `Legfeljebb ${MAX_ADDED_MINUTES} lehet`)
              .typeError('Számot kell írni')
              .required('Nincs megadva érték')
            })}
          onSubmit={(values) => {
            const running = teams.flatMap(it => [it.relayMatch, it.strategyMatch]).filter(it => it.state === "IN PROGRESS").length;
            setConfirmDialog({
              title: 'Idő hozzáadása minden futó játéknak',
              facts: [
                { label: 'Érintett játékok', value: `${running} futó játék` },
                { label: 'Változás', value: formatMinutes(Number(values.time)) },
              ],
              description: 'Minden most futó váltó és stratégiás játék vége ennyivel tolódik. A még el nem kezdett játékokat nem érinti.',
              confirmLabel: 'Hozzáadás mindenkinek',
              confirm: async () => {
                try {
                  for (const a of teams) {
                    if (a.relayMatch.state === "IN PROGRESS") {
                      await addMinutes(a.relayMatch.matchID, values.time);
                    }
                    if (a.strategyMatch.state === "IN PROGRESS") {
                      await addMinutes(a.strategyMatch.matchID, values.time);
                    }
                  }
                  enqueueSnackbar("Sikeres művelet", { variant: 'success' });
                } catch (e) {
                  const message = errorMessage(e);
                  enqueueSnackbar(message, { variant: 'error' });
                }
              },
            })
          }}>
          <Stack sx={{ gap: '4px' }}>
            <Stack sx={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: '8px 10px' }}>
              <Box component="label" htmlFor="all-minutes" sx={{ fontWeight: 500 }}>Idő hozzáadása minden futó játéknak</Box>
              <Field name="time">
                {({ field, meta }: FieldProps<string | number>) => <Box
                  component="input"
                  {...field}
                  id="all-minutes"
                  aria-invalid={meta.touched && meta.error !== undefined}
                  aria-describedby={meta.touched && meta.error !== undefined ? 'all-minutes-error' : 'all-minutes-hint'}
                  placeholder="perc"
                  inputMode="numeric"
                  sx={{ font: 'inherit', height: 40, boxSizing: 'border-box', width: 110, padding: '0 12px', border: '1px solid #9e9e9e', borderRadius: '8px' }}
                />}
              </Field>
              <Button variant="contained" color="primary" type="submit" sx={{ textTransform: 'none', height: 40 }}>
                Hozzáadás
              </Button>
            </Stack>
            <ErrorMessage name="time" render={msg => (
              <Box id="all-minutes-error" sx={{ color: 'error.main', fontSize: '0.875rem' }}>{msg}</Box>
            )}/>
            <Box id="all-minutes-hint" sx={{ fontSize: 13, color: MUTED }}>
              Minden most futó váltó és stratégiás játék vége ennyivel tolódik; negatív szám elvesz. Hozzáadás előtt még megerősítést kér.
            </Box>
          </Stack>
          </Form>
        </Stack>
      </Stack>
      <Stack {...panelProps('competitions', shownTab)}>
        <Stack sx={{ padding: '10px' }}>
          <CompetitionTable competitions={competitions ?? []} teamCounts={teamCounts}/>
        </Stack>
      </Stack>
      <Stack {...panelProps('stats', shownTab)}>
        <Stats data={teams} titleOf={titleOf} known={titles}/>
      </Stack>
      <Stack {...panelProps('import-export', shownTab)}>
        <ImportExport teams={teams} onImported={() => { void mutate(); }}
          onOpenCompetitions={() => { openTab('competitions'); }}
          onCompetitionsImported={() => { void refetchCompetitions(); }}/>
      </Stack>
      {teachers && <Stack {...panelProps('teachers', shownTab)}>
        <TeachersTab teachers={teachers} refresh={refetchTeachers}/>
      </Stack>}
      </>}
    </Stack>
  )
}

/// One row per competition, in the order of their names.
function Stats(props: {
  data: TeamModelDto[],
  titleOf: (competitionId: string) => string,
  /// The competitions the server has, which alone have a page to link to.
  known: ReadonlyMap<string, string>,
}) {
  const competitionIds = Array.from(new Set(props.data.map(it => it.competitionId ?? '')))
    .sort((a, b) => props.titleOf(a).localeCompare(props.titleOf(b), 'hu'));
  const stat = competitionIds.map(competitionId => {
    const current = props.data.filter(it => (it.competitionId ?? '') === competitionId);
    const bothNotStarted = current.filter(it => it.strategyMatch.state === "NOT STARTED" && it.relayMatch.state === "NOT STARTED").length;
    const relayInProgress = current.filter(it => it.relayMatch.state === "IN PROGRESS").length;
    const strategyInProgress = current.filter(it => it.strategyMatch.state === "IN PROGRESS").length;
    const finishedRelayScores = current.flatMap(it => it.relayMatch.state === "FINISHED" ? [it.relayMatch.score] : []);
    const finishedStrategyScores = current.flatMap(it => it.strategyMatch.state === "FINISHED" ? [it.strategyMatch.score] : []);
    const strategyPoints = Array.from(new Set(finishedStrategyScores));
    const relayPoints = Array.from(new Set(finishedRelayScores));
    return {
      competitionId,
      competition: props.titleOf(competitionId),
      all: current.length,
      notStarted: bothNotStarted,
      relayInProgress: relayInProgress,
      strategyInProgress: strategyInProgress,
      relay: finishedRelayScores.length,
      strategy: finishedStrategyScores.length,
      finished: current.filter(it => it.strategyMatch.state === "FINISHED" && it.relayMatch.state === "FINISHED").length,
      strategyPoints: strategyPoints.map(it => ({
        point: it,
        count: finishedStrategyScores.filter(s => s === it).length
      })),
      relayPoints: relayPoints.map(it => ({
        point: it,
        count: finishedRelayScores.filter(s => s === it).length
      })),
    }
  })
  return <>
  <Stack sx={{ fontSize: '14px', padding: '10px' }}>
    <span>
      A hármasok csapatszámok: <Progress notStarted='még nem kezdte el' inProgress='folyamatban' finished='befejezte'/>.
      A Teljes verseny oszlopban befejezte, aki mindkét játékot befejezte, és még nem kezdte el, aki egyiket sem.
    </span>
  </Stack>
  <Table>
    <TableHead>
      <TableRow>
        <TableCell>Verseny</TableCell>
        <TableCell>Összesen</TableCell>
        <TableCell>Váltó</TableCell>
        <TableCell>Stratégiás</TableCell>
        <TableCell>Teljes verseny</TableCell>
        <TableCell>Relay-Pontszámok</TableCell>
        <TableCell>Strategy-Pontszámok</TableCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {stat.map(s => (
        <TableRow key={s.competitionId}>
          <TableCell>
            {props.known.has(s.competitionId) && <CompetitionPageLink id={s.competitionId} title={s.competition}/>}
            {s.competition}
          </TableCell>
          <TableCell>{s.all}</TableCell>
          <TableCell><Progress notStarted={s.all - s.relayInProgress - s.relay} inProgress={s.relayInProgress} finished={s.relay}/></TableCell>
          <TableCell><Progress notStarted={s.all - s.strategyInProgress - s.strategy} inProgress={s.strategyInProgress} finished={s.strategy}/></TableCell>
          <TableCell><Progress notStarted={s.notStarted} inProgress={s.all - s.notStarted - s.finished} finished={s.finished}/></TableCell>
          <TableCell>{s.relayPoints.sort((a, b) => a.point - b.point).map(it => <Fragment key={it.point}>{it.point}: {it.count} db <br/></Fragment>)}</TableCell>
          <TableCell>{s.strategyPoints.sort((a, b) => a.point - b.point).map(it => <Fragment key={it.point}>{it.point}: {it.count} db <br/></Fragment>)}</TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
  </>
}

// Not started is grey, not red: early in a round it is the expected state.
// Also the legend above the stats table, with words in place of the counts.
export function Progress(props: { notStarted: ReactNode, inProgress: ReactNode, finished: ReactNode }) {
  const theme = useTheme();
  return (<>
    <i title='NOT STARTED' style={{ color: theme.palette.text.secondary }}>{props.notStarted}</i> / <i title='IN PROGRESS' style={{ color: "orange" }}>{props.inProgress}</i> / <i title='FINISHED' style={{ color: "green" }}>{props.finished}</i>
  </>);
}
