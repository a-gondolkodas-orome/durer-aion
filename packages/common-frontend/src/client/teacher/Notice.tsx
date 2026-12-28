import { Typography } from '@mui/material';
import { Stack } from '@mui/system';
import type { ReactNode } from 'react';
import { CARD_PADDING, cardSx, sectionTitleSx } from '../components/adminStyles';

/// A page that could not open, saying why in the place of its content.
export function Notice(props: { title: string, children: ReactNode }) {
  return (
    <Stack sx={{ margin: '40px auto', maxWidth: '560px', gap: '12px', padding: CARD_PADDING, ...cardSx }}>
      <Typography component="h1" sx={sectionTitleSx}>{props.title}</Typography>
      <Typography role="status">{props.children}</Typography>
    </Stack>
  );
}
