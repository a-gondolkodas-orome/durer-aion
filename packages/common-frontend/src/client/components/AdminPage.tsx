import { Stack } from '@mui/material';
import { createTheme, ThemeProvider, type Theme } from '@mui/material/styles';
import type {} from '@mui/x-data-grid/themeAugmentation';
import type { ReactNode } from 'react';
import { CARD_RADIUS, CONTROL_RADIUS } from './adminStyles';

// The look of MUI's components on the admin page and a teacher's, set here once
// rather than at each use. A team's pages are outside it and keep their own.

const adminTheme = (outer: Theme) => createTheme(outer, {
  shape: { borderRadius: parseInt(CONTROL_RADIUS) },
  typography: { button: { textTransform: 'none' } },
  components: {
    MuiButton: { styleOverrides: {
      root: { minHeight: 40 },
      sizeSmall: { minHeight: 32 },
    } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: CARD_RADIUS } } },
    // White on the page's cream background too.
    MuiOutlinedInput: { styleOverrides: { root: { backgroundColor: '#fff' } } },
    MuiDataGrid: { styleOverrides: { root: {
      // The grid rounds its header's corners by this as well as its own frame.
      '--unstable_DataGrid-radius': CARD_RADIUS,
      backgroundColor: '#fff',
    } } },
  },
});

/// The side margins too, which no page inside adds to: from `lg` on, the
/// window is wider than the page and leaves them itself.
export function AdminPage(props: { children: ReactNode }) {
  return (
    <ThemeProvider theme={adminTheme}>
      <Stack sx={{ paddingX: { xs: '16px', lg: 0 } }}>{props.children}</Stack>
    </ThemeProvider>
  );
}
