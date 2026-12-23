import { Box, Button, Link, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { Stack } from '@mui/system';
import { useEffect, useState } from 'react';
import useSWR from 'swr';
import { localizeProblem } from 'schemas';
import { useAdminPaths } from '../components/admin-area';
import { BORDER, MUTED } from '../components/adminStyles';
import { competitionTitle, slug } from '../components/CompetitionTable';
import { Loading } from '../components/Loading';
import type { ProblemUseDto } from '../dto/TeamStateDto';
import { useSearchProblems } from '../hooks/user-hooks';
import { useErrorMessage } from '../utils/error-message';

// The teacher's own problems (#573), the Feladataim tab of their /tanar page:
// those they wrote and their copies of the organisers', each opening its
// editor. A new one is written in the relay it is first used in.

/** The search waits for the typing to pause. */
const SEARCH_DELAY_MS = 300;

export function TeacherProblems() {
  const errorMessage = useErrorMessage();
  const searchProblems = useSearchProblems();
  const paths = useAdminPaths();
  const [typed, setTyped] = useState('');
  const [q, setQ] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => { setQ(typed); }, SEARCH_DELAY_MS);
    return () => { clearTimeout(timer); };
  }, [typed]);
  const { data, error } = useSWR(['teacher/problems', q], ([, query]) => searchProblems({ q: query, owner: 'own' }),
    { keepPreviousData: true });

  return (
    <Stack sx={{ gap: '16px' }} data-testid="teacherProblems">
      <Typography sx={{ fontSize: 14 }}>
        Itt azok a feladatok vannak, amelyeket te írtál, vagy a szervezőkéi közül átvettél. Új feladatot egy feladatsor
        készítésekor vagy szerkesztésekor írhatsz, a „+ Új feladat” gombbal; utána más feladatsorokban is használhatod.
      </Typography>
      <Stack sx={{ flexDirection: 'row' }}>
        <Button variant="outlined" href={paths.newCompetition}>Új feladatsor készítése</Button>
      </Stack>
      <TextField size="small" label="Keresés név vagy szöveg szerint" value={typed} sx={{ maxWidth: '400px' }}
        onChange={(event) => { setTyped(event.target.value); }}/>
      {error !== undefined && <Typography role="alert" color="error">{errorMessage(error)}</Typography>}
      {data === undefined && error === undefined && <Loading/>}
      {data !== undefined && data.problems.length === 0 && <Typography sx={{ color: MUTED }}>
        {q === '' ? 'Még nincs saját feladatod.' : 'Nincs ilyen feladatod.'}
      </Typography>}
      {data !== undefined && data.problems.length > 0 &&
        <Box sx={{ backgroundColor: '#fff', border: `1px solid ${BORDER}`, borderRadius: '8px', overflowX: 'auto' }}>
          <Table size="small" aria-label="Feladataim">
            <TableHead>
              <TableRow>
                <TableCell>Feladat</TableCell>
                <TableCell>Válasz</TableCell>
                <TableCell>Használja</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.problems.map(({ problem, uses }) => (
                <TableRow key={problem.id}>
                  <TableCell>
                    <Link href={paths.problemEdit(problem.id)}>{slug(problem.id)}</Link>
                    <Box sx={{ fontSize: '12px', color: MUTED, maxWidth: '420px', whiteSpace: 'nowrap', overflow: 'hidden',
                      textOverflow: 'ellipsis' }}>{localizeProblem(problem, 'hu').problemText}</Box>
                  </TableCell>
                  <TableCell>{problem.answer}</TableCell>
                  <TableCell sx={{ fontSize: '13px' }}><UsedBy uses={uses}/></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>}
      {data?.truncated === true && <Typography sx={{ fontSize: '12px', color: MUTED }}>
        Csak az első {data.problems.length} feladat látszik: szűkítsd a keresést.
      </Typography>}
    </Stack>
  );
}

/// The sets using a problem, each once.
function UsedBy({ uses }: { uses: ProblemUseDto[] }) {
  const paths = useAdminPaths();
  const sets = [...new Map(uses.map(use => [use.competitionId, use])).values()];
  if (sets.length === 0) return <Box component="span" sx={{ color: MUTED }}>egy feladatsor sem</Box>;
  return sets.map(({ competitionId, metadata }) => (
    <Box key={competitionId}>
      <Link href={paths.competition(competitionId)}>{competitionTitle({ id: competitionId, metadata })}</Link>
    </Box>
  ));
}
