import { Box, Button, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { Stack } from '@mui/system';
import useSWR from 'swr';
import type { MatchStatus } from 'schemas';
import { useTeacherRepo } from '../client-repo-context';
import { competitionTitle } from '../components/CompetitionTable';
import { BORDER, MUTED } from '../components/adminStyles';
import { Loading } from '../components/Loading';
import { TeamImport } from '../components/TeamImport';
import type { CompetitionSummaryDto } from '../dto/TeamStateDto';
import { download } from '../utils/download';
import { useErrorMessage } from '../utils/error-message';
import { joinCodesFileName, joinCodesOfExport, joinCodesTsv, TSV } from '../utils/team-tsv';

// The teams of a teacher's own competitions (#573), the Résztvevők tab of their
// /tanar page: the organisers' import, of names into those competitions alone,
// and the list with the join codes the teacher hands out. Resetting a team or giving it more time is
// still the organisers'. TeamImport.tsx says why a team is a résztvevő here.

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
      {props.competitions.length === 0 ? <Typography sx={{ color: MUTED }}>
        Résztvevőket a saját versenyeidbe importálhatsz: előbb készíts egy versenyt.
      </Typography> : <>
        <TeamImport importTeams={file => repo.importTeams(file)} onImported={() => { void mutate(); }}
          codesFile={rows => joinCodesTsv(rows.map(joinCodesOfExport))}>
          <TeacherImportHelp/>
        </TeamImport>
        {error !== undefined && <Typography role="alert" color="error">{errorMessage(error)}</Typography>}
        {teams === undefined && error === undefined && <Loading/>}
        {teams !== undefined && teams.length === 0 && <Typography sx={{ color: MUTED }}>Még nincs résztvevő.</Typography>}
        {teams !== undefined && teams.length > 0 && <>
          <Stack sx={{ flexDirection: 'row' }}>
            <Button
              variant="outlined"
              onClick={() => { download(joinCodesFileName(), joinCodesTsv(teams.map(team => [team.teamName, team.competitionId, team.joinCode])), TSV); }}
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

/// What a teacher's import takes: the name and the competition, by its id
/// alone, since a teacher's has no edition or round to name it by (teams.ts).
function TeacherImportHelp() {
  return (
    <Typography sx={{ fontSize: 14 }}>
      CSV vagy tabulátorral tagolt fájl, az első sora a fejléc, benne a <b>Teamname</b> oszlop, a résztvevő neve, és
      a <b>Competition</b> oszlop, a verseny azonosítója a Versenyek fülről. A többi oszlop kimarad. A hibás sorok
      kimaradnak, a többi bekerül.
    </Typography>
  );
}
