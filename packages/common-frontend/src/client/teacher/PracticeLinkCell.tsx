import { IconButton } from '@mui/material';
import ContentCopy from '@mui/icons-material/ContentCopy';
import LinkIcon from '@mui/icons-material/Link';
import { Stack } from '@mui/system';
import { practiceLink } from './practice-link';
import { useCopyLink } from './practice-switch';

/// A competition's practice in the teacher's list (#573): an icon turning it
/// on, or once on, its link to open and to copy. It is turned off on the
/// competition's own page.
export function PracticeLinkCell(props: { name: string, token: string | null, onTurnOn: () => void }) {
  const { name, token } = props;
  const copyLink = useCopyLink();
  if (token === null) {
    return (
      <IconButton size="small" aria-label={`Gyakorlás bekapcsolása: ${name}`} title="Gyakorlás bekapcsolása" onClick={props.onTurnOn}>
        <LinkIcon fontSize="small"/>
      </IconButton>
    );
  }
  const url = practiceLink(token);
  return (
    <Stack sx={{ flexDirection: 'row' }}>
      <IconButton size="small" color="primary" href={url} target="_blank" rel="noreferrer"
        aria-label={`A gyakorlás megnyitása: ${name}`} title="A gyakorlás megnyitása">
        <LinkIcon fontSize="small"/>
      </IconButton>
      <IconButton size="small" aria-label={`A gyakorlás linkjének másolása: ${name}`} title="A gyakorlás linkjének másolása"
        onClick={() => { void copyLink(url); }}>
        <ContentCopy fontSize="small"/>
      </IconButton>
    </Stack>
  );
}
