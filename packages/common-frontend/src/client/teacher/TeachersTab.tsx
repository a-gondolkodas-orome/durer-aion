import { Box, Button, Dialog, IconButton, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import ContentCopy from '@mui/icons-material/ContentCopy';
import { Stack } from '@mui/system';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import type { KeyedMutator } from 'swr';
import { CARD_PADDING, cardSx, DIALOG_BACKGROUND, MUTED, pageSx, sectionTitleSx } from '../components/adminStyles';
import { ConfirmDialog, type ConfirmDialogInterface } from '../components/ConfirmDialog';
import { TableFrame } from '../components/TableFrame';
import type { TeacherAccountDto, TeacherLinkDto } from '../dto/TeamStateDto';
import { useIssueTeacher, useRevokeTeacher, useRotateTeacher } from '../hooks/user-hooks';
import { useErrorMessage } from '../utils/error-message';

// The organisers' Tanárok tab (#573): a teacher's account is issued here, and
// its link, which logs the teacher in, is shown this once. A lost link is
// replaced by a new one (Új link), which ends the old one; a teacher who should
// no longer have one is revoked, for good. What a teacher wrote stays either way.

const LINK_TITLE_ID = 'teacher-link-title';

/** The address a teacher's link opens: the token after `#`, which keeps it
 *  out of the server's logs and the Referer. */
export function teacherLink(token: string, origin = window.location.origin): string {
  return `${origin}/tanar#${token}`;
}

export function TeachersTab(props: { teachers: TeacherAccountDto[], refresh: KeyedMutator<TeacherAccountDto[] | null> }) {
  const errorMessage = useErrorMessage();
  const issueTeacher = useIssueTeacher();
  const rotateTeacher = useRotateTeacher();
  const revokeTeacher = useRevokeTeacher();
  const { enqueueSnackbar } = useSnackbar();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState<TeacherLinkDto | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogInterface | null>(null);

  const issue = async () => {
    setBusy(true);
    try {
      setLink(await issueTeacher({ name: name.trim() }));
      setName('');
      void props.refresh();
    } catch (e: unknown) {
      enqueueSnackbar(errorMessage(e), { variant: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const rotate = (teacher: TeacherAccountDto) => {
    setConfirmDialog({
      title: 'Új link a tanárnak',
      facts: [{ label: 'Tanár', value: teacher.name }],
      description: 'A régi link és minden vele megnyitott munkamenet azonnal megszűnik. Az új link csak egyszer látszik.',
      confirmLabel: 'Új link',
      confirm: async () => {
        try {
          setLink(await rotateTeacher(teacher.id));
        } catch (e: unknown) {
          enqueueSnackbar(errorMessage(e), { variant: 'error' });
        }
        void props.refresh();
      },
    });
  };

  const revoke = (teacher: TeacherAccountDto) => {
    setConfirmDialog({
      title: 'A tanár hozzáférésének visszavonása',
      facts: [{ label: 'Tanár', value: teacher.name }],
      description: 'A linkje és minden munkamenete azonnal megszűnik, és nem kaphat újat. Amit készített, megmarad.',
      confirmLabel: 'Visszavonás',
      danger: true,
      confirm: async () => {
        try {
          await revokeTeacher(teacher.id);
        } catch (e: unknown) {
          enqueueSnackbar(errorMessage(e), { variant: 'error' });
        }
        void props.refresh();
      },
    });
  };

  return (
    <Stack sx={pageSx} data-testid="teachersTab">
      <ConfirmDialog confirmDialog={confirmDialog} setConfirmDialog={setConfirmDialog}/>
      <LinkDialog link={link} onClose={() => { setLink(null); }}/>
      <Stack sx={{ ...cardSx, padding: CARD_PADDING, gap: '16px' }}>
        <Typography sx={{ fontSize: '14px', color: MUTED }}>
          A tanár a linkjével lép be a saját oldalára, ahol saját versenyeket készíthet. A link csak a kiadásakor látszik:
          ha elvész, az Új link gomb ad helyette másikat.
        </Typography>
        <Stack component="form" sx={{ flexDirection: 'row', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-start' }}
          onSubmit={(event) => { event.preventDefault(); if (name.trim() !== '') void issue(); }}>
          <TextField size="small" label="Név" value={name} required sx={{ flex: '1 1 220px' }}
            onChange={(event) => { setName(event.target.value); }}/>
          <Button type="submit" variant="contained" disabled={busy || name.trim() === ''}>Tanár hozzáadása</Button>
        </Stack>
      </Stack>
      {props.teachers.length === 0 ? <Typography sx={{ fontSize: '14px' }}>Még nincs tanár.</Typography>
        : <TableFrame>
          <Table size="small" aria-label="Tanárok">
            <TableHead>
              <TableRow>
                <TableCell>Név</TableCell>
                <TableCell>Hozzáadva</TableCell>
                {/* The teacher's own visits: their students' do not count. */}
                <TableCell>Tanár utoljára itt járt</TableCell>
                <TableCell>Állapot</TableCell>
                <TableCell/>
              </TableRow>
            </TableHead>
            <TableBody>
              {props.teachers.map(teacher => (
                <TableRow key={teacher.id}>
                  <TableCell>{teacher.name}</TableCell>
                  <TableCell>{new Date(teacher.createdAt).toLocaleDateString('hu-HU')}</TableCell>
                  <TableCell>{teacher.lastUsedOn === null ? 'még nem lépett be'
                    : new Date(teacher.lastUsedOn).toLocaleDateString('hu-HU', { timeZone: 'UTC' })}</TableCell>
                  <TableCell>{teacher.revoked ? 'visszavonva' : 'aktív'}</TableCell>
                  <TableCell>
                    {!teacher.revoked && <Stack sx={{ flexDirection: 'row', gap: '8px', justifyContent: 'flex-end' }}>
                      <Button size="small" onClick={() => { rotate(teacher); }}>Új link</Button>
                      <Button size="small" color="error" onClick={() => { revoke(teacher); }}>Visszavonás</Button>
                    </Stack>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableFrame>}
    </Stack>
  );
}

/// The link just issued, shown this once, with a button copying it.
function LinkDialog(props: { link: TeacherLinkDto | null, onClose: () => void }) {
  const { enqueueSnackbar } = useSnackbar();
  const url = props.link === null ? '' : teacherLink(props.link.token);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      enqueueSnackbar('A link a vágólapra került.', { variant: 'info' });
    } catch {
      enqueueSnackbar('A másolás nem sikerült, jelöld ki kézzel.', { variant: 'error' });
    }
  };
  return (
    // No `onClose`: only Kész closes it, as a stray click or Escape would lose
    // the link, which is shown this once.
    <Dialog open={props.link !== null} aria-labelledby={LINK_TITLE_ID}
      slotProps={{ paper: { sx: { width: 640, maxWidth: 'calc(100% - 24px)', backgroundColor: DIALOG_BACKGROUND } } }}>
      {props.link !== null && <Stack sx={{ padding: '20px 24px', gap: '12px' }}>
        <Box component="h2" id={LINK_TITLE_ID} sx={sectionTitleSx}>
          {props.link.teacher.name} linkje
        </Box>
        <Typography sx={{ fontSize: '14px' }}>
          Ez a link csak most látszik: küldd el a tanárnak. Aki megkapja, a tanár nevében lép be, ezért csak neki add oda.
        </Typography>
        <Stack sx={{ flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          <TextField size="small" value={url} fullWidth label="Link"
            slotProps={{ htmlInput: { readOnly: true, style: { fontFamily: 'monospace' } } }}
            onFocus={(event) => { event.target.select(); }}/>
          <IconButton aria-label="A link másolása" title="Másolás" onClick={() => { void copy(); }}>
            <ContentCopy fontSize="small"/>
          </IconButton>
        </Stack>
        <Stack sx={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
          <Button variant="contained" onClick={props.onClose}>Kész</Button>
        </Stack>
      </Stack>}
    </Dialog>
  );
}
