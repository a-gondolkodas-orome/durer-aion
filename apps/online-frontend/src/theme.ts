// Branding, not configuration: every build of this app uses these, so they live
// in git rather than in a gitignored `.env` that goes stale when the sample
// changes (#443).
const ACCENT_COLOR = '#11009E';

export const theme = {
  palette: {
    primary: {
      main: ACCENT_COLOR,
      contrastText: '#fff',
    },
  },
}
