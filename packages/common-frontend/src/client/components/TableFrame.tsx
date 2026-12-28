import { Box } from '@mui/material';
import type { ReactNode } from 'react';
import { cardSx } from './adminStyles';

/// A table's card, which a table wider than the page scrolls inside.
/// Positioned, so that a visually hidden heading scrolls with the table
/// instead of widening the page on a phone.
export function TableFrame(props: { children: ReactNode }) {
  return <Box sx={{ ...cardSx, position: 'relative', overflowX: 'auto' }}>{props.children}</Box>;
}
