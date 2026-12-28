import { Box, Button, Typography } from '@mui/material';
import { DataGrid, ExportCsv, type GridColDef, Toolbar } from '@mui/x-data-grid';
import { Stack } from '@mui/system';
import useSWR from 'swr';
import type { MatchStatus } from 'schemas';
import { useTeacherRepo } from '../client-repo-context';
import { competitionTitle } from '../components/CompetitionTable';
import { CARD_PADDING, cardSx, MUTED } from '../components/adminStyles';
import { Loading } from '../components/Loading';
import { TeamImport } from '../components/TeamImport';
import type { CompetitionSummaryDto, TeamModelDto } from '../dto/TeamStateDto';
import { download } from '../utils/download';
import { useErrorMessage } from '../utils/error-message';
import { joinCodesFileName, joinCodesOfExport, joinCodesTsv, TSV } from '../utils/team-tsv';

// The teams of a teacher's own competitions (#573), the Résztvevők tab of their
// /tanar page: the organisers' import, of names into those competitions alone,
// and the list with the join codes the teacher hands out and the results,
// downloaded as CSV. Resetting a team or giving it more time is
// still the organisers'. TeamImport.tsx says why a team is a résztvevő here.

/** A team's relay, as the teacher follows it. */
const RELAY_STATE: Record<MatchStatus['state'], string> = {
  'NOT STARTED': 'Nem kezdte el',
  'IN PROGRESS': 'Folyamatban',
  FINISHED: 'Befejezte',
};

/// The CSV is the grid as it stands, filter included: the results, without
/// the join codes, which leave the page through their own button, as on the
/// admin page.
function ResultsToolbar() {
  return (
    <Toolbar>
      <ExportCsv size="small" options={{ fileName: 'eredmenyek', utf8WithBom: true, allColumns: true }}>
        Letöltés CSV-ként
      </ExportCsv>
    </Toolbar>
  );
}

/// The participants with their results: the relay's score and each problem's
/// points, one column per problem of the longest relay among them, blank
/// before a relay ends. `titles` name the sets, where the list holds more
/// than one's participants.
export function ParticipantsGrid(props: { teams: TeamModelDto[], titles?: ReadonlyMap<string, string> }) {
  const results = (team: TeamModelDto) => team.relayMatch.state === 'FINISHED' ? team.relayMatch : undefined;
  const problemCount = Math.max(0, ...props.teams.map(team => results(team)?.relayResults?.length ?? 0));
  const columns: GridColDef[] = [
    { field: 'teamName', headerName: 'Név', width: 200 },
    ...props.titles === undefined ? [] : [{ field: 'competition', headerName: 'Feladatsor', width: 180 }],
    {
      field: 'joinCode', headerName: 'Belépőkód', width: 140, disableExport: true,
      renderCell: ({ value }: { value?: string }) => <Box component="span" sx={{ fontFamily: 'monospace' }}>{value}</Box>,
    },
    { field: 'relay', headerName: 'Váltó', width: 130 },
    { field: 'score', headerName: 'Pont', width: 90, type: 'number' },
    ...Array.from({ length: problemCount }, (_, index): GridColDef => ({
      field: `problem${index}`, headerName: `${index + 1}. feladat`, width: 100, type: 'number',
    })),
  ];
  const rows = props.teams.map(team => ({
    id: team.teamId,
    teamName: team.teamName,
    competition: props.titles?.get(team.competitionId ?? '') ?? team.competitionId,
    joinCode: team.joinCode,
    relay: RELAY_STATE[team.relayMatch.state],
    score: results(team)?.score ?? null,
    ...Object.fromEntries((results(team)?.relayResults ?? []).map((problem, index) => [`problem${index}`, problem.points])),
  }));
  return (
    <Box data-testid="participantsGrid">
      <DataGrid
        aria-label="Résztvevők"
        columns={columns}
        rows={rows}
        initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
        pageSizeOptions={[10, 25, 50, 100]}
        showToolbar
        slots={{ toolbar: ResultsToolbar }}
        disableRowSelectionOnClick
        // As tall as the page of rows, as the admin page's.
        sx={{ height: 'auto' }}
      />
    </Box>
  );
}

export function TeacherTeams(props: { competitions: CompetitionSummaryDto[] }) {
  const repo = useTeacherRepo();
  const errorMessage = useErrorMessage();
  // With no competition there is no team to list: one in use cannot be deleted.
  const { data: teams, error, mutate } = useSWR(props.competitions.length === 0 ? null : 'teacher/teams',
    () => repo.getTeams());
  const titles = new Map(props.competitions.map(it => [it.id, competitionTitle(it)]));

  return (
    <Stack sx={{ gap: '16px' }} data-testid="teacherTeams">
      {props.competitions.length === 0 ? <Typography sx={{ color: MUTED }}>
        Itt a versenyeid résztvevőit látod, a belépőkódjaikkal és az eredményeikkel. Előbb készíts egy feladatsort, aztán
        a saját oldalán, a Verseny résznél add hozzá a résztvevőket.
      </Typography> : <>
        <Stack sx={{ ...cardSx, padding: CARD_PADDING, gap: '16px' }}>
          <Typography sx={{ fontSize: 14 }}>
            Résztvevőket a legegyszerűbben a feladatsor saját oldalán adhatsz hozzá, a nevüket beírva. Egyszerre több
            feladatsorhoz fájlból is importálhatod őket:
          </Typography>
          <TeamImport importTeams={file => repo.importTeams(file)} onImported={() => { void mutate(); }}
            codesFile={rows => joinCodesTsv(rows.map(joinCodesOfExport))}>
            <TeacherImportHelp/>
          </TeamImport>
        </Stack>
        <ExpiryNote/>
        {error !== undefined && <Typography role="alert" color="error">{errorMessage(error)}</Typography>}
        {teams === undefined && error === undefined && <Loading/>}
        {teams !== undefined && teams.length === 0 && <Typography sx={{ color: MUTED }}>Még nincs résztvevő.</Typography>}
        {teams !== undefined && teams.length > 0 && <>
          <JoinCodesDownload teams={teams}/>
          <ParticipantsGrid teams={teams} titles={titles}/>
        </>}
      </>}
    </Stack>
  );
}

/// The file of the teams' join codes, for the teacher to hand out.
export function JoinCodesDownload({ teams }: { teams: TeamModelDto[] }) {
  return (
    <Stack sx={{ flexDirection: 'row' }}>
      <Button
        variant="outlined"
        onClick={() => { download(joinCodesFileName(), joinCodesTsv(teams.map(team => [team.teamName, team.competitionId, team.joinCode])), TSV); }}
      >
        {`Mind a(z) ${teams.length} résztvevő letöltése belépőkódokkal`}
      </Button>
    </Stack>
  );
}

/// That a team lasts three months from its last use (#961): beside the list rather than in the
/// import's help, since it is about what the teacher keeps, not the file.
export function ExpiryNote() {
  return (
    <Typography sx={{ fontSize: 14 }}>
      <b>A résztvevők a legutóbbi importálásuk, illetve az utolsó váltójuk után három hónappal eltűnnek</b>, belépőkódjukkal és eredményeikkel együtt: ami
      kell belőlük, addig töltsd le. Utána ugyanazokkal a nevekkel újra importálhatod őket, új belépőkóddal.
    </Typography>
  );
}

/// What a teacher's import takes: the name and the competition, by its id
/// alone, since a teacher's has no edition or round to name it by (teams.ts).
function TeacherImportHelp() {
  return (
    <Typography sx={{ fontSize: 14 }}>
      CSV vagy tabulátorral tagolt fájl, az első sora a fejléc, benne a <b>Név</b> oszlop, a résztvevő neve, és
      a <b>Verseny</b> oszlop, a feladatsor azonosítója a Feladatsorok fülről. A többi oszlop kimarad. A hibás sorok
      kimaradnak, a többi bekerül.
    </Typography>
  );
}
