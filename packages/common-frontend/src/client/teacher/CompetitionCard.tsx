import { Box, Button, IconButton, Link, TextField, Typography } from '@mui/material';
import ContentCopy from '@mui/icons-material/ContentCopy';
import { Stack } from '@mui/system';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import useSWR from 'swr';
import { useTeacherRepo } from '../client-repo-context';
import { BORDER, MUTED } from '../components/adminStyles';
import { WARNING } from '../components/EditPageParts';
import { ImportMessages } from '../components/TeamImport';
import type { TeamImportResultDto } from '../dto/TeamStateDto';
import { useErrorMessage } from '../utils/error-message';
import { TSV } from '../utils/team-tsv';
import { namesTsv, readNames } from './participant-names';
import { useCopyLink } from './practice-switch';

// A set held as a competition (#573), on its page: the teacher types the
// participants' names, and each gets a join code. The names go through the
// import the Résztvevők tab takes a file for.

/// What became of the names sent.
function addedText({ successful, existing, failed }: TeamImportResultDto): string {
  return `${successful} résztvevő hozzáadva${existing > 0 ? `, ${existing} már szerepelt` : ''}${
    failed > 0 ? `, ${failed} nem került be` : ''}.`;
}

export function CompetitionCard(props: { competitionId: string, onImported: () => void }) {
  const repo = useTeacherRepo();
  const errorMessage = useErrorMessage();
  const copyLink = useCopyLink();
  const { enqueueSnackbar } = useSnackbar();
  const { data: practice } = useSWR(['teacher/practice-link', props.competitionId], ([, id]) => repo.getPracticeLink(id));
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<TeamImportResultDto | null>(null);
  const { names, repeated } = readNames(text);
  const loginPage = window.location.origin;

  const add = async () => {
    setBusy(true);
    try {
      const answer = await repo.importTeams(new File([namesTsv(names, props.competitionId)], 'resztvevok.tsv', { type: TSV }));
      setResult(answer);
      // Kept where a name failed, to correct and send again: those added already stay as they are.
      if (answer.failed === 0 && answer.successful + answer.existing > 0) setText('');
      props.onImported();
    } catch (e: unknown) {
      enqueueSnackbar(errorMessage(e), { variant: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack component="section" aria-labelledby="competition-card-title" sx={{ gap: '10px', padding: '16px', backgroundColor: '#fff',
      border: `1px solid ${BORDER}`, borderRadius: '8px' }}>
      <Typography component="h3" id="competition-card-title" sx={{ fontSize: '17px', fontWeight: 600 }}>Verseny</Typography>
      <Typography sx={{ fontSize: '14px' }}>
        <b>Te is látod az eredményeket.</b> Minden résztvevő, akár egy diák, akár egy csapat, saját belépőkódot kap, és
        egyszer játszhatja végig a feladatsort. Akkor kezdhetik el, amikor megkapják tőled a kódot.
      </Typography>
      {practice != null && practice.token !== null && <Typography role="note" sx={{ fontSize: '14px', color: WARNING }}>
        A gyakorlás be van kapcsolva: akinél ott van a linkje, előre megnézheti a feladatokat és a válaszokat. A verseny
        idejére kapcsold ki.
      </Typography>}
      <TextField multiline minRows={3} maxRows={12} label="A résztvevők neve, soronként egy" value={text} disabled={busy}
        placeholder={'Kiss Anna\nNagy Bence'} slotProps={{ inputLabel: { shrink: true } }}
        error={repeated.length > 0}
        helperText={repeated.length > 0
          ? `Többször szerepel: ${repeated.join(', ')}. Különböztesd meg őket, például az osztályukkal.` : undefined}
        onChange={(event) => { setText(event.target.value); }}/>
      <Stack sx={{ flexDirection: 'row' }}>
        <Button variant="outlined" disabled={busy || names.length === 0 || repeated.length > 0} onClick={() => { void add(); }}>
          {busy ? 'Hozzáadás…' : 'Résztvevők hozzáadása'}
        </Button>
      </Stack>
      {result !== null && <>
        <Typography role="status" sx={{ fontSize: '14px' }}>{addedText(result)}</Typography>
        <ImportMessages result={result}/>
      </>}
      <Box sx={{ fontSize: '14px', color: MUTED }}>
        A kóddal itt lépnek be: <Link href={loginPage} target="_blank" rel="noreferrer">{loginPage}</Link>
        <IconButton size="small" aria-label="A belépés címének másolása" title="Másolás" onClick={() => { void copyLink(loginPage); }}>
          <ContentCopy fontSize="inherit"/>
        </IconButton>
      </Box>
    </Stack>
  );
}
