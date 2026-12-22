import { Box, Button, IconButton, Link, Typography } from '@mui/material';
import ContentCopy from '@mui/icons-material/ContentCopy';
import { Stack } from '@mui/system';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import useSWR from 'swr';
import { useTeacherRepo } from '../client-repo-context';
import { BORDER, MUTED } from '../components/adminStyles';
import { ConfirmDialog, type ConfirmDialogInterface } from '../components/ConfirmDialog';
import type { PracticeLinkDto } from '../dto/TeamStateDto';
import { useErrorMessage } from '../utils/error-message';
import { practiceLink } from './practice-link';

// Practice for one of the teacher's competitions (#573), on its page: off
// until the teacher turns it on, then a link for the students, until it is
// turned off.

export function PracticeLinkCard(props: { competitionId: string }) {
  const repo = useTeacherRepo();
  const errorMessage = useErrorMessage();
  const { enqueueSnackbar } = useSnackbar();
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogInterface | null>(null);
  const { data, error, mutate } = useSWR(['teacher/practice-link', props.competitionId],
    ([, id]) => repo.getPracticeLink(id));

  const change = async (request: (competitionId: string) => Promise<PracticeLinkDto>) => {
    try {
      await mutate(await request(props.competitionId), { revalidate: false });
    } catch (e: unknown) {
      enqueueSnackbar(errorMessage(e), { variant: 'error' });
    }
  };

  const turnOn = () => {
    setConfirmDialog({
      title: 'Gyakorlás bekapcsolása',
      description: 'A linkkel bárki, belépőkód nélkül, bármikor végigjátszhatja a váltót, és ügyeskedve a válaszokat is '
        + 'megnézheti. Ha a feladatokkal versenyt is tartasz, csak a verseny után kapcsold be.',
      confirmLabel: 'Bekapcsolás',
      confirm: () => change(id => repo.turnPracticeOn(id)),
    });
  };
  const turnOff = () => {
    setConfirmDialog({
      title: 'Gyakorlás kikapcsolása',
      description: 'A link nem nyílik meg többé. Ha később újra bekapcsolod, új linket kapsz.',
      confirmLabel: 'Kikapcsolás',
      danger: true,
      confirm: () => change(id => repo.turnPracticeOff(id)),
    });
  };

  return (
    <Stack component="section" aria-labelledby="practice-link-title" sx={{ gap: '10px', padding: '16px', backgroundColor: '#fff',
      border: `1px solid ${BORDER}`, borderRadius: '8px' }}>
      <ConfirmDialog confirmDialog={confirmDialog} setConfirmDialog={setConfirmDialog}/>
      <Typography component="h2" id="practice-link-title" sx={{ fontSize: '20px', fontWeight: 600 }}>Gyakorlás</Typography>
      {error !== undefined && <Typography role="alert" color="error">{errorMessage(error)}</Typography>}
      {data?.token === null && <>
        <Typography sx={{ fontSize: '14px', color: MUTED }}>
          Kikapcsolva. Bekapcsolva kapsz egy linket: akinek elküldöd, a váltót a saját böngészőjében bármikor, akárhányszor
          végigjátszhatja, belépőkód és indítási ablak nélkül.
        </Typography>
        <Stack sx={{ flexDirection: 'row' }}><Button variant="outlined" onClick={turnOn}>Gyakorlás bekapcsolása</Button></Stack>
      </>}
      {data != null && data.token !== null && <>
        <PracticeAddress url={practiceLink(data.token)}/>
        <Typography sx={{ fontSize: '14px', color: MUTED }}>
          Küldd el a linket a diákjaidnak. Az eredményüket csak ők látják, a Résztvevők között nem jelenik meg. Ha
          módosítod a versenyt, a gyakorlás is az új feladatokkal indul.
        </Typography>
        <Stack sx={{ flexDirection: 'row' }}>
          <Button variant="outlined" color="error" onClick={turnOff}>Gyakorlás kikapcsolása</Button>
        </Stack>
      </>}
    </Stack>
  );
}

/// The link, to open or to copy.
function PracticeAddress({ url }: { url: string }) {
  const { enqueueSnackbar } = useSnackbar();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      enqueueSnackbar('A link a vágólapra került.', { variant: 'info' });
    } catch {
      enqueueSnackbar('A másolás nem sikerült, jelöld ki kézzel.', { variant: 'error' });
    }
  };
  return (
    <Stack sx={{ flexDirection: 'row', alignItems: 'center', gap: '4px' }}>
      <Box sx={{ fontFamily: 'monospace', fontSize: '14px', overflowWrap: 'anywhere' }}>
        <Link href={url} target="_blank" rel="noreferrer">{url}</Link>
      </Box>
      <IconButton size="small" aria-label="A link másolása" title="Másolás" onClick={() => { void copy(); }}>
        <ContentCopy fontSize="inherit"/>
      </IconButton>
    </Stack>
  );
}
