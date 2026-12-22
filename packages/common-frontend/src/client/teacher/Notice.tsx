import { Typography } from '@mui/material';
import { Stack } from '@mui/system';
import type { ReactNode } from 'react';
import { BORDER } from '../components/adminStyles';

/// A page that could not open, saying why in the place of its content.
export function Notice(props: { title: string, children: ReactNode }) {
  return (
    <Stack sx={{ margin: '40px auto', maxWidth: '560px', gap: '12px', padding: '24px', backgroundColor: '#fff',
      border: `1px solid ${BORDER}`, borderRadius: '8px' }}>
      <Typography component="h1" sx={{ fontSize: '20px', fontWeight: 600 }}>{props.title}</Typography>
      <Typography role="status">{props.children}</Typography>
    </Stack>
  );
}
