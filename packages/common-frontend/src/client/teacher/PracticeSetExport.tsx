import { Button, Typography } from '@mui/material';
import { Stack } from '@mui/system';
import useSWR from 'swr';
import { BORDER, MUTED } from '../components/adminStyles';
import type { AdminCompetitionDto } from '../dto/TeamStateDto';
import { useCompetition } from '../hooks/user-hooks';
import { download } from '../utils/download';

/// The teacher's competition alone as a bundle (`Bundle` in problem-bank),
/// which `npm run bank:from-bundle` reads. The organisers' export leaves a
/// teacher's rows out, so this is their one way out of the server.
export function practiceSetBundle({ competition, relayProblems }: Pick<AdminCompetitionDto, 'competition' | 'relayProblems'>): object {
  const { id, ...body } = competition;
  return {
    format: 'durer-competitions',
    version: 1,
    competitions: { [id]: body },
    problems: Object.fromEntries(relayProblems.map(({ problem: { id: problemId, ...problem } }) => [problemId, problem])),
  };
}

/// On the organisers' page of a teacher's competition (#573), and on no other:
/// its relay as a file, for a practice set opened by its link alone
/// (docs/COMPETITIONS.md § *A teacher's set, by its link*).
export function PracticeSetExport(props: { competitionId: string }) {
  const getCompetition = useCompetition();
  // The key of the page around it, so the two share one request.
  const { data } = useSWR(['team/admin/competitions', props.competitionId], ([, id]) => getCompetition(id));
  if (data?.createdBy == null || data.competition.relay === undefined) return null;
  return (
    <Stack component="section" aria-labelledby="practice-set-title" sx={{ gap: '10px', padding: '16px', backgroundColor: '#fff',
      border: `1px solid ${BORDER}`, borderRadius: '8px' }}>
      <Typography component="h2" id="practice-set-title" sx={{ fontSize: '20px', fontWeight: 600 }}>
        A váltógyakorló oldalra
      </Typography>
      <Typography sx={{ fontSize: '14px', color: MUTED }}>
        A letöltött fájlból fejlesztő készíthet olyan feladatsort, amely a váltógyakorló oldalon csak a linkjével nyílik
        meg. Listában nem szerepel, de nem titkos: a feladatok és a válaszok a nyilvános kódba kerülnek. Előtte kérd a
        készítő beleegyezését, és nézd át, nincs-e benne személyes adat vagy olyan szöveg, kép, amely nem tehető közzé.
      </Typography>
      <Stack sx={{ flexDirection: 'row' }}>
        <Button variant="outlined" onClick={() => {
          download(`${data.id}.json`, JSON.stringify(practiceSetBundle(data), null, 2), 'application/json');
        }}>
          Feladatsor letöltése
        </Button>
      </Stack>
    </Stack>
  );
}
