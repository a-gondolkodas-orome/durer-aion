import { useState } from 'react';
import { Stack } from '@mui/system';
import { Button, MenuItem, TextField } from '@mui/material';
import { useSnackbar } from 'notistack';
import { resultsFileName, resultsTable } from 'schemas';
import type { CompetitionSummaryDto, TeamModelDto } from '../dto/TeamStateDto';
import { useAll, useMatchState } from '../hooks/user-hooks';
import { download } from '../utils/download';
import { useErrorMessage } from '../utils/error-message';
import { hasStarted, isRunning, teamResult } from '../utils/team-results';
import { TSV } from '../utils/team-tsv';
import { competitionTitle } from './CompetitionTable';

const runningMatches = (teams: readonly TeamModelDto[]) =>
  teams.flatMap(it => [it.relayMatch, it.strategyMatch]).filter(isRunning).length;

/// A competition the server no longer has goes by its id, as in the statistics.
const unknownCompetition = (id: string): Pick<CompetitionSummaryDto, 'id' | 'metadata' | 'byOrganisers'> =>
  ({ id, metadata: { kind: 'other', label: { hu: id } } });

/// The results of a round, one competition's file at a time, in the columns
/// `scripts/admin.py` writes. The points are read when a file is asked for, not
/// taken from the list the page has open. A teacher's competitions (#573) are
/// left out: their results are the teacher's.
export function ResultsExport(props: {
  teams: TeamModelDto[], competitions: CompetitionSummaryDto[], onTeamsLoaded: (teams: TeamModelDto[]) => void,
}) {
  const getAll = useAll();
  const getMatchState = useMatchState();
  const { enqueueSnackbar } = useSnackbar();
  const errorMessage = useErrorMessage();
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<string>();

  const known = new Map(props.competitions.map(it => [it.id, it]));
  const startedTeams = (teams: TeamModelDto[], id: string) => teams.filter(it => (it.competitionId ?? '') === id && hasStarted(it));
  const listed = [...new Set(props.teams.filter(hasStarted).map(it => it.competitionId ?? ''))]
    .map(id => known.get(id) ?? unknownCompetition(id))
    .filter(({ byOrganisers }) => byOrganisers !== false)
    .sort((a, b) => competitionTitle(a).localeCompare(competitionTitle(b), 'hu'));
  // An only one needs no picking.
  const selected = listed.length === 1 ? listed[0] : listed.find(({ id }) => id === picked);
  const started = selected ? startedTeams(props.teams, selected.id) : [];
  const running = runningMatches(started);

  const runExport = async (competition: Pick<CompetitionSummaryDto, 'id' | 'metadata'>) => {
    setBusy(true);
    try {
      const teams = await getAll();
      props.onTeamsLoaded(teams);
      const current = startedTeams(teams, competition.id);
      const results = await Promise.all(current.map(team => teamResult(team, getMatchState)));
      download(resultsFileName(competition.id), resultsTable(competition, results), TSV);
      const stillRunning = runningMatches(current);
      if (stillRunning > 0) {
        enqueueSnackbar(`${stillRunning} játék még fut, a letöltött eredmény nem végleges.`, { variant: 'warning' });
      }
    } catch (e: unknown) {
      enqueueSnackbar(errorMessage(e), { variant: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack sx={{ gap: '16px' }}>
      <Stack component="h3" sx={{ margin: 0, fontSize: 18, fontWeight: 500 }}>Eredmények letöltése</Stack>
      <Stack sx={{ fontSize: 14 }}>
        Versenyenként egy fájl a résztvevők pontszámaival, a váltóé feladatonként is. Aki egyik játékot sem kezdte el,
        nincs benne. A fájl titkos adatokat tartalmaz: benne vannak a belépőkódok.
      </Stack>
      {listed.length === 0 ? <Stack sx={{ fontSize: 14 }}>Még senki sem kezdett játékot.</Stack>
        : <Stack sx={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: '8px 16px' }}>
          <TextField select size="small" label="Verseny" value={selected?.id ?? ''} sx={{ width: '260px' }}
            onChange={event => { setPicked(event.target.value); }}>
            {listed.map(each => <MenuItem key={each.id} value={each.id}>{competitionTitle(each)}</MenuItem>)}
          </TextField>
          <Button variant="outlined" color="primary" disabled={busy || selected === undefined}
            onClick={() => { if (selected) void runExport(selected); }}>
            Eredmények letöltése
          </Button>
          {selected && <span style={{ fontSize: 14 }}>
            {`${started.length} résztvevő${running > 0 ? `, ${running} játék még fut` : ''}`}
          </span>}
        </Stack>}
    </Stack>
  );
}
