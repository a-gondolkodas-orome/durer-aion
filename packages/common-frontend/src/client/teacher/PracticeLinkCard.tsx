import { Box, Button, Chip, IconButton, Link, Typography } from '@mui/material';
import ContentCopy from '@mui/icons-material/ContentCopy';
import { Stack } from '@mui/system';
import { useState } from 'react';
import useSWR from 'swr';
import { useTeacherRepo } from '../client-repo-context';
import { BORDER, MUTED } from '../components/adminStyles';
import { ConfirmDialog, type ConfirmDialogInterface } from '../components/ConfirmDialog';
import { useErrorMessage } from '../utils/error-message';
import { practiceLink } from './practice-link';
import { useCopyLink, usePracticeSwitch } from './practice-switch';

// Practice for one of the teacher's competitions (#573), on its page: off
// until the teacher turns it on, then a link for the students, until it is
// turned off. Turning it on is confirmed only where the set has participants,
// whose competition the link gives the answers to.

export function PracticeLinkCard(props: { competitionId: string, confirmFirst: boolean }) {
  const repo = useTeacherRepo();
  const errorMessage = useErrorMessage();
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogInterface | null>(null);
  const { data, error, mutate } = useSWR(['teacher/practice-link', props.competitionId],
    ([, id]) => repo.getPracticeLink(id));

  const { turnOn, turnOnNow, turnOff } = usePracticeSwitch((_id, link) => mutate(link, { revalidate: false }));

  return (
    <Stack component="section" aria-labelledby="practice-link-title" sx={{ gap: '10px', padding: '16px', backgroundColor: '#fff',
      border: `1px solid ${BORDER}`, borderRadius: '8px' }}>
      <ConfirmDialog confirmDialog={confirmDialog} setConfirmDialog={setConfirmDialog}/>
      <Stack sx={{ flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
        <Typography component="h3" id="practice-link-title" sx={{ fontSize: '17px', fontWeight: 600 }}>Gyakorlás</Typography>
        <Chip size="small" color="primary" label="Ajánlott"/>
      </Stack>
      <Typography sx={{ fontSize: '14px' }}>
        <b>Egyetlen linket küldesz el, mást nem kell beállítanod.</b> A diákok belépőkód nélkül, bármikor, akárhányszor
        végigjátszhatják a feladatsort. A pontjaikat a saját böngészőjükben látják, te nem.
      </Typography>
      {error !== undefined && <Typography role="alert" color="error">{errorMessage(error)}</Typography>}
      {data?.token === null && <>
        <Stack sx={{ flexDirection: 'row' }}>
          <Button variant="contained" onClick={() => {
            if (props.confirmFirst) setConfirmDialog(turnOn(props.competitionId));
            else void turnOnNow(props.competitionId);
          }}>
            Gyakorlás bekapcsolása
          </Button>
        </Stack>
      </>}
      {data != null && data.token !== null && <>
        <PracticeAddress url={practiceLink(data.token)}/>
        <Typography sx={{ fontSize: '14px', color: MUTED }}>
          Ezt a linket küldd el a diákjaidnak. Ha módosítod a feladatsort, a gyakorlás is az új feladatokkal indul.
          Ügyeskedve a válaszok is megnézhetők benne.
        </Typography>
        <Stack sx={{ flexDirection: 'row' }}>
          <Button variant="outlined" color="error" onClick={() => { setConfirmDialog(turnOff(props.competitionId)); }}>
            Gyakorlás kikapcsolása
          </Button>
        </Stack>
      </>}
    </Stack>
  );
}

/// The link, to open or to copy.
function PracticeAddress({ url }: { url: string }) {
  const copyLink = useCopyLink();
  return (
    <Stack sx={{ flexDirection: 'row', alignItems: 'center', gap: '4px' }}>
      <Box sx={{ fontFamily: 'monospace', fontSize: '14px', overflowWrap: 'anywhere' }}>
        <Link href={url} target="_blank" rel="noreferrer">{url}</Link>
      </Box>
      <IconButton size="small" aria-label="A link másolása" title="Másolás" onClick={() => { void copyLink(url); }}>
        <ContentCopy fontSize="inherit"/>
      </IconButton>
    </Stack>
  );
}
