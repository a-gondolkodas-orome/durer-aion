import { Box, Button, IconButton, Link, Typography } from '@mui/material';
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
// turned off.

export function PracticeLinkCard(props: { competitionId: string }) {
  const repo = useTeacherRepo();
  const errorMessage = useErrorMessage();
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogInterface | null>(null);
  const { data, error, mutate } = useSWR(['teacher/practice-link', props.competitionId],
    ([, id]) => repo.getPracticeLink(id));

  const { turnOn, turnOff } = usePracticeSwitch((_id, link) => mutate(link, { revalidate: false }));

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
        <Stack sx={{ flexDirection: 'row' }}>
          <Button variant="outlined" onClick={() => { setConfirmDialog(turnOn(props.competitionId)); }}>
            Gyakorlás bekapcsolása
          </Button>
        </Stack>
      </>}
      {data != null && data.token !== null && <>
        <PracticeAddress url={practiceLink(data.token)}/>
        <Typography sx={{ fontSize: '14px', color: MUTED }}>
          Küldd el a linket a diákjaidnak. Az eredményüket csak ők látják, a Résztvevők között nem jelenik meg. Ha
          módosítod a versenyt, a gyakorlás is az új feladatokkal indul.
        </Typography>
        <Typography sx={{ fontSize: '14px', color: MUTED }}>
          Szeretnéd, hogy a feladatsor később is elérhető maradjon? Írj a szervezőknek, és szívesen feltesszük
          a <Link href="https://gyakorlo.durerinfo.hu/valto/" target="_blank" rel="noreferrer">Dürer váltógyakorló
          oldalára</Link>. Ott is csak az nyitja meg, akinek elküldöd a linket, de a feladatok és a megoldások
          nyilvánosan is megtalálhatók lesznek.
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
