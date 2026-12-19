import { Box, Button, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { Stack } from '@mui/system';
import useSWR from 'swr';
import type { MatchStatus } from 'schemas';
import { useTeacherRepo } from '../client-repo-context';
import { competitionTitle } from '../components/CompetitionTable';
import { BORDER, MUTED } from '../components/adminStyles';
import { InfoTip } from '../components/InfoTip';
import { Loading } from '../components/Loading';
import { TeamImport } from '../components/TeamImport';
import type { CompetitionSummaryDto } from '../dto/TeamStateDto';
import { download } from '../utils/download';
import { useErrorMessage } from '../utils/error-message';
import { joinCodesFileName, teamTsvRow, teamsTsv, TSV } from '../utils/team-tsv';

// The teams of a teacher's own competitions (#573), on their /tanar page: the
// organisers' TSV import, into those competitions alone, and the list with the
// join codes the teacher hands out. Resetting a team or giving it more time is
// still the organisers'. A teacher may give each student a code of their own,
// so a team is a résztvevő here, whichever it stands for.

/** A team's relay, as the teacher follows it. */
function relayText(match: MatchStatus): string {
  switch (match.state) {
    case 'NOT STARTED': return 'Nem kezdte el';
    case 'IN PROGRESS': return 'Folyamatban';
    case 'FINISHED': return `Befejezte: ${match.score} pont`;
  }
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
      <Typography component="h2" sx={{ fontSize: '20px', fontWeight: 600 }}>Résztvevők</Typography>
      {props.competitions.length === 0 ? <Typography sx={{ color: MUTED }}>
        Résztvevőket a saját versenyeidbe importálhatsz: előbb készíts egy versenyt.
      </Typography> : <>
        <TeamImport importTeams={file => repo.importTeams(file)} onImported={() => { void mutate(); }}>
          <TeacherImportHelp/>
        </TeamImport>
        {error !== undefined && <Typography role="alert" color="error">{errorMessage(error)}</Typography>}
        {teams === undefined && error === undefined && <Loading/>}
        {teams !== undefined && teams.length === 0 && <Typography sx={{ color: MUTED }}>Még nincs résztvevő.</Typography>}
        {teams !== undefined && teams.length > 0 && <>
          <Stack sx={{ flexDirection: 'row' }}>
            <Button
              variant="outlined"
              onClick={() => { download(joinCodesFileName(), teamsTsv(teams.map(teamTsvRow)), TSV); }}
            >
              {`Mind a(z) ${teams.length} résztvevő letöltése belépőkódokkal`}
            </Button>
          </Stack>
          <Box sx={{ backgroundColor: '#fff', border: `1px solid ${BORDER}`, borderRadius: '8px', overflowX: 'auto' }}>
            <Table size="small" aria-label="Résztvevők">
              <TableHead>
                <TableRow>
                  <TableCell>Név</TableCell>
                  <TableCell>Verseny</TableCell>
                  <TableCell>Belépőkód</TableCell>
                  <TableCell>Váltó</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {teams.map(team => (
                  <TableRow key={team.teamId}>
                    <TableCell>{team.teamName}</TableCell>
                    <TableCell>{titles.get(team.competitionId ?? '') ?? team.competitionId}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: '13px' }}>{team.joinCode}</TableCell>
                    <TableCell>{relayText(team.relayMatch)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </>}
      </>}
    </Stack>
  );
}

/// What a teacher's import takes: the organisers' columns, but the
/// competition by its id alone, since a teacher's has no edition or round to
/// name it by, and the identifiers the server's (teams.ts).
function TeacherImportHelp() {
  return (
    <Stack sx={{ fontSize: 14, gap: '8px', '& ul': { margin: 0, paddingLeft: '20px' }, '& li': { margin: '4px 0' } }}>
      <span>
        Táblázatkezelőből CSV-ként mentett táblázat (Excelben: „CSV UTF-8”), vagy a lenti gombbal letöltött fájl; a
        fájl neve mindegy. A táblázatkezelő „tabulátorral tagolt” mentése helyett CSV-t válassz: abban az idézőjel a
        mező része lenne. Az első sora a fejléc. Az oszlopok sorrendje tetszőleges, az ismeretlenek kimaradnak.
      </span>
      <span>Kötelező oszlopok:</span>
      <ul>
        <li><b>Teamname</b>: a résztvevő neve, egy csapaté vagy egy diáké</li>
        <li><b>Competition</b>: a verseny azonosítója, a fenti táblázat Azonosító oszlopából</li>
      </ul>
      <span>Elhagyható vagy üresen hagyható oszlopok:</span>
      <ul>
        <li><b>Email</b>, <b>Other</b></li>
        <li>
          <b>ID</b>, <b>Login Code</b>, <b>Credentials</b>: új résztvevőnél üresen kell hagyni, a szerver adja őket
          <InfoTip label="ID, Login Code, Credentials">
            Egy már importált résztvevő sora a sajátjait tartalmazhatja: így a letöltött fájl javítva újra importálható.
          </InfoTip>
        </li>
        <li>
          <b>Opens At</b>, <b>Closes At</b>: a résztvevő saját indítási ablaka a versenyé helyett
          <InfoTip label="Opens At, Closes At">
            Időzónás időpont, például 2026-11-20T15:00+01:00; a Closes At elhagyható. Csak azt korlátozza, mikor kezdhet
            játékot: az elkezdett játék végig fut.
          </InfoTip>
        </li>
      </ul>
      <span>
        A sorok egyenként kerülnek be: a hibás sorok kimaradnak, a többi bekerül. Az importáltak belépőkódjait
        az importálás után megjelenő gomb adja, az összesét a lista feletti gomb.
      </span>
    </Stack>
  );
}
