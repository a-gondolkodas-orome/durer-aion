import { Box, Typography } from '@mui/material';
import { Stack } from '@mui/system';
import useSWR from 'swr';
import { useTeacherRepo } from '../client-repo-context';
import { cardTitleSx, sectionTitleSx } from '../components/adminStyles';
import { useErrorMessage } from '../utils/error-message';
import { CompetitionCard } from './CompetitionCard';
import { PracticeLinkCard } from './PracticeLinkCard';
import { ExpiryNote, JoinCodesDownload, ParticipantsGrid } from './TeacherTeams';

// The two ways a teacher shares a set (#573), on its page: practice, a link
// that needs nothing more, and a competition, whose participants each get a
// join code and whose results the teacher sees.

export function SharingSection({ competitionId }: { competitionId: string }) {
  const repo = useTeacherRepo();
  const errorMessage = useErrorMessage();
  const { data, error, mutate } = useSWR('teacher/teams', () => repo.getTeams());
  const teams = data?.filter(team => team.competitionId === competitionId);
  return (
    <Stack component="section" aria-labelledby="sharing-title" sx={{ gap: '12px' }}>
      <Typography component="h2" id="sharing-title" sx={sectionTitleSx}>Megosztás a diákokkal</Typography>
      <Box sx={{ display: 'grid', gap: '16px', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' } }}>
        {/* Until the participants are known, there may be some. */}
        <PracticeLinkCard competitionId={competitionId} confirmFirst={teams === undefined || teams.length > 0}/>
        <CompetitionCard competitionId={competitionId} onImported={() => { void mutate(); }}/>
      </Box>
      {error !== undefined && <Typography role="alert" color="error">{errorMessage(error)}</Typography>}
      {teams !== undefined && teams.length > 0 && <>
        <Typography component="h3" sx={cardTitleSx}>A verseny résztvevői</Typography>
        <JoinCodesDownload teams={teams}/>
        <ParticipantsGrid teams={teams}/>
        <ExpiryNote/>
      </>}
    </Stack>
  );
}
