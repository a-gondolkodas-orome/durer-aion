import { Box, Button, Checkbox, Chip, Dialog, IconButton, ListSubheader, MenuItem, TextField, Typography } from '@mui/material';
import ExpandLess from '@mui/icons-material/ExpandLess';
import Visibility from '@mui/icons-material/Visibility';
import { Stack } from '@mui/system';
import { useEffect, useState } from 'react';
import useSWR from 'swr';
import type { Language, ProblemId } from 'schemas';
import { localizeProblem } from 'schemas';
import type { AdminProblemSearchResultDto, ProblemOwnerDto } from '../dto/TeamStateDto';
import { useOwnProblem, usePickerCompetitions, useSearchProblems } from '../hooks/user-hooks';
import type { CompetitionSummaryDto } from '../dto/TeamStateDto';
import { useErrorMessage } from '../utils/error-message';
import { BORDER, DIALOG_BACKGROUND, insetSx, MUTED, sectionTitleSx } from './adminStyles';
import { competitionTitle, slug } from './CompetitionTable';
import { ExerciseTask } from './ExerciseTask';
import { Loading } from './Loading';
import { useAdminArea } from './admin-area';
import { ownPicks } from './own-picks';

// The relay editor's picker: every problem held, the database's and the
// code's, found by id or slug or by a competition using them, to add to this
// relay by id. A problem added so is shared: a fix to it reaches every relay
// using it. One held in code is marked "kód". The relay editor's Másolat
// makes a copy for its relay alone. The search starts among
// the database's problems, what a relay most often reuses; the competition
// filter widens it to both, as an in-code competition's problems are in code.
//
// A teacher (#573) picks among their own problems and the organisers', which
// the filter tells apart in place of where each is stored. An organisers' one
// joins the relay as the teacher's own copy, made as it is added
// (`ownPicks`): one already made is shown in its source's place.

const TITLE_ID = 'problem-picker-title';
/** The search waits for the typing to pause. */
const SEARCH_DELAY_MS = 250;

type Storage = 'any' | 'database' | 'code';
const STORAGE_LABEL: Record<Storage, string> = { any: 'Bármelyik', database: 'Adatbázis', code: 'Kód' };
type Owner = 'any' | ProblemOwnerDto;
const OWNER_LABEL: Record<Owner, string> = { any: 'Mind', own: 'Saját', organisers: 'Szervezői' };

export function ProblemPicker(props: {
  open: boolean, onClose: () => void, onAdd: (picked: AdminProblemSearchResultDto[]) => void,
  /** The problems the relay already has, which are marked and not offered again. */
  inRelay: ReadonlySet<ProblemId>, language: Language, competitionId: string,
  /** Where the first picked problem would go, and at how many points. */
  serial: number, points: number,
}) {
  return (
    <Dialog open={props.open} onClose={props.onClose} aria-labelledby={TITLE_ID} slotProps={{ paper: { sx: {
      width: 760, maxWidth: { xs: 'calc(100% - 24px)', sm: 'calc(100% - 64px)' }, margin: { xs: '12px', sm: '32px' },
      border: `1px solid ${BORDER}`, backgroundColor: DIALOG_BACKGROUND,
    } } }}>
      {props.open && <PickerContent {...props}/>}
    </Dialog>
  );
}

// Mounted only while the picker is open, so each opening starts unselected.
function PickerContent(props: Parameters<typeof ProblemPicker>[0]) {
  const errorMessage = useErrorMessage();
  const getCompetitions = usePickerCompetitions();
  const searchProblems = useSearchProblems();
  const ownProblem = useOwnProblem();
  const { teacher } = useAdminArea();
  const [typed, setTyped] = useState('');
  const [q, setQ] = useState('');
  const [competition, setCompetition] = useState('');
  const [stored, setStored] = useState<Storage>('database');
  const [owner, setOwner] = useState<Owner>('any');
  const [adding, setAdding] = useState(false);
  const [addErrors, setAddErrors] = useState<string[]>([]);
  const [selected, setSelected] = useState<ReadonlyMap<ProblemId, AdminProblemSearchResultDto>>(new Map());
  const [previewed, setPreviewed] = useState<ProblemId | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => { setQ(typed); }, SEARCH_DELAY_MS);
    return () => { clearTimeout(timer); };
  }, [typed]);
  // Its own key: a teacher's list holds the organisers' competitions too.
  const { data: competitions } = useSWR('picker/competitions', getCompetitions);
  const { data, error, mutate } = useSWR(['team/admin/problems', q, competition, stored, owner],
    ([, query, id, storage, whose]) => searchProblems({
      q: query, ...(id !== '' && { competition: id }),
      ...teacher ? whose !== 'any' && { owner: whose } : storage !== 'any' && { stored: storage },
    }), { revalidateOnFocus: false });

  const toggle = (result: AdminProblemSearchResultDto, on: boolean) => {
    setSelected((current) => {
      const next = new Map(current);
      if (on) next.set(result.problem.id, result);
      else next.delete(result.problem.id);
      return next;
    });
  };
  // In the order the results show them: a competition's filter gives its relay's.
  const add = async () => {
    const shown = data?.problems.filter(({ problem }) => selected.has(problem.id)) ?? [];
    const picked = [...shown, ...[...selected.values()].filter(each => !shown.includes(each))];
    if (!teacher) {
      props.onAdd(picked);
      return;
    }
    setAdding(true);
    setAddErrors([]);
    try {
      const own = await ownPicks(picked, props.inRelay, ownProblem);
      if (own.errors.length === 0) {
        props.onAdd(own.picked);
        return;
      }
      // What was made stays selected, as the copy the next search shows.
      setAddErrors(own.errors);
      setSelected(new Map(own.picked.map(each => [each.problem.id, each])));
    } catch (e: unknown) {
      setAddErrors([errorMessage(e)]);
    } finally {
      setAdding(false);
    }
    void mutate();
  };

  return <>
    <Stack sx={{ padding: { xs: '16px', sm: '20px 24px' }, gap: '4px', backgroundColor: '#fff',
      borderBottom: `1px solid ${BORDER}` }}>
      <Box component="h2" id={TITLE_ID} sx={sectionTitleSx}>Meglévő feladat hozzáadása</Box>
      <Typography sx={{ fontSize: '13px', color: MUTED }}>
        {teacher
          ? 'A saját feladataid és a szervezőké. A szervezői feladat a saját másolatodként kerül a váltóba: azt '
            + 'szerkesztheted, és a javításod csak a te feladatsoraidra hat ki.'
          : 'Az adatbázisban és a kódban tárolt feladatok. A hozzáadott feladat közös: a javítása minden versenyre kihat, '
            + 'amely használja. A Másolat olyan példányt készít belőle, amely csak ebben a váltóban szerepel.'}
      </Typography>
    </Stack>
    <Stack sx={{ padding: { xs: '16px', sm: '16px 24px' }, gap: '12px' }}>
      <Stack sx={{ flexDirection: 'row', gap: '12px', flexWrap: 'wrap' }}>
        <TextField size="small" label="Keresés azonosító, név vagy szöveg szerint" value={typed} autoFocus
          sx={{ flex: '1 1 260px' }} onChange={(event) => { setTyped(event.target.value); }}/>
        <TextField select size="small" label={teacher ? 'Feladatsor' : 'Verseny'} value={competition} sx={{ flex: '1 1 220px' }}
          onChange={(event) => {
            setCompetition(event.target.value);
            if (event.target.value !== '') setStored('any');
          }}>
          <MenuItem value="">Bármelyik</MenuItem>
          {/* A select's options are its children alone, so the groups are a flat list. */}
          {teacher
            ? [
              ...pickerGroup('Saját feladatsoraim', (competitions ?? []).filter(({ byOrganisers }) => byOrganisers !== true), props.competitionId),
              ...pickerGroup('Szervezők feladatsorai', (competitions ?? []).filter(({ byOrganisers }) => byOrganisers === true), props.competitionId),
            ]
            : (competitions ?? []).map(each => (
              <MenuItem key={each.id} value={each.id}>
                {competitionTitle(each)}{each.id === props.competitionId ? ' (ez a verseny)' : ''}
              </MenuItem>
            ))}
        </TextField>
        {teacher
          ? <TextField select size="small" label="Kié" value={owner} sx={{ flex: '0 1 150px' }}
            onChange={(event) => { setOwner(event.target.value as Owner); }}>
            {(['any', 'own', 'organisers'] as const).map(each => <MenuItem key={each} value={each}>{OWNER_LABEL[each]}</MenuItem>)}
          </TextField>
          : <TextField select size="small" label="Tárolás" value={stored} sx={{ flex: '0 1 150px' }}
            onChange={(event) => { setStored(event.target.value as Storage); }}>
            {(['database', 'code', 'any'] as const).map(each => <MenuItem key={each} value={each}>{STORAGE_LABEL[each]}</MenuItem>)}
          </TextField>}
      </Stack>
      {error !== undefined && <Typography role="alert" color="error">{errorMessage(error)}</Typography>}
      {addErrors.length > 0 && <Stack role="alert" sx={{ color: 'error.main', fontSize: '14px' }}>
        {addErrors.map(each => <span key={each}>{each}</span>)}
      </Stack>}
      {data === undefined && error === undefined && <Loading/>}
      {data !== undefined && data.problems.length === 0 &&
        <Typography sx={{ fontSize: '14px', color: MUTED }}>Nincs ilyen feladat.</Typography>}
      {data !== undefined && data.problems.length > 0 &&
        <Stack component="ul" aria-label="Találatok" sx={{ margin: 0, padding: 0, listStyle: 'none', gap: '6px',
          maxHeight: '55vh', overflowY: 'auto' }}>
          {data.problems.map((result) => {
            const { problem, uses } = result;
            const name = slug(problem.id);
            const present = props.inRelay.has(problem.id);
            const opened = previewed === problem.id;
            const { problemText, imageUrl } = localizeProblem(problem, props.language);
            return (
              <Stack component="li" key={problem.id} aria-label={name}
                sx={{ ...insetSx, padding: '6px 10px', backgroundColor: '#fff' }}>
                <Stack sx={{ flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                  <Checkbox size="small" checked={present || selected.has(problem.id)} disabled={present}
                    slotProps={{ input: { 'aria-label': `Kiválasztás: ${name}` } }}
                    onChange={(event) => { toggle(result, event.target.checked); }}/>
                  <Stack sx={{ flex: 1, minWidth: 0 }}>
                    <Stack sx={{ flexDirection: 'row', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <Box component="span" sx={{ fontWeight: 500 }}>{name}</Box>
                      <Box component="span" sx={{ fontSize: '12px', color: MUTED, fontFamily: 'monospace' }}>{problem.id}</Box>
                      {!teacher && result.storedIn === 'code' && <Chip size="small" variant="outlined" label="kód"
                        title="Kódban tárolt feladat: a javítása ennek a szervernek az adatbázisába kerül."/>}
                      {!teacher && result.storedIn === 'archive' && <Chip size="small" variant="outlined" label="archívum"
                        title="Archivált feladat: itt nem javítható, de a Másolat szerkeszthető példányt készít belőle."/>}
                      {result.owner === 'own' && <Chip size="small" color="primary" label="saját"/>}
                      {result.owner === 'organisers' && <Chip size="small" color="primary" variant="outlined" label="szervezői"
                        title="A szervezők feladata: a hozzáadás a saját másolatodat teszi a váltóba."/>}
                      {present && <Chip size="small" label="már a váltóban"/>}
                    </Stack>
                    <Box sx={{ fontSize: '12px', color: MUTED, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {uses.length === 0 ? 'Egy váltó sem használja.'
                        : `Használja: ${[...new Map(uses.map(use => [use.competitionId, use])).values()]
                          .map(use => competitionTitle({ id: use.competitionId, metadata: use.metadata })).join(', ')}`}
                    </Box>
                  </Stack>
                  <IconButton size="small" aria-label={`Előnézet: ${name}`} aria-expanded={opened}
                    onClick={() => { setPreviewed(opened ? null : problem.id); }}>
                    {opened ? <ExpandLess fontSize="inherit"/> : <Visibility fontSize="inherit"/>}
                  </IconButton>
                </Stack>
                {opened && <Box role="region" aria-label={`Így látja a résztvevő: ${name}`}
                  sx={{ borderTop: `1px solid ${BORDER}`, marginTop: '6px', padding: '12px 4px 4px' }}>
                  <ExerciseTask task={problemText} serial={props.serial} availablePoints={props.points}
                    pictureUrl={imageUrl ?? null} language={props.language}/>
                  <Typography sx={{ fontSize: '12px', color: MUTED, marginTop: '8px' }}>Válasz: {problem.answer}</Typography>
                </Box>}
              </Stack>
            );
          })}
        </Stack>}
      {data?.truncated === true && <Typography sx={{ fontSize: '12px', color: MUTED }}>
        Csak az első {data.problems.length} találat látszik: szűkítsd a keresést.
      </Typography>}
    </Stack>
    <Stack sx={{ flexDirection: 'row', justifyContent: 'flex-end', gap: '12px', padding: { xs: '12px 16px', sm: '12px 24px' },
      borderTop: `1px solid ${BORDER}` }}>
      <Button variant="outlined" onClick={props.onClose}>Mégse</Button>
      <Button variant="contained" disabled={selected.size === 0 || adding} onClick={() => { void add(); }}>
        {selected.size === 0 ? 'Hozzáadás' : `Hozzáadás (${selected.size})`}
      </Button>
    </Stack>
  </>;
}

/// A teacher's group of the picker's competitions, under its heading, by
/// title, `current` marked as the one edited; none for an empty one.
function pickerGroup(heading: string, competitions: CompetitionSummaryDto[], current: string | undefined) {
  if (competitions.length === 0) return [];
  return [
    <ListSubheader key={heading}>{heading}</ListSubheader>,
    ...[...competitions].sort((a, b) => competitionTitle(a).localeCompare(competitionTitle(b), 'hu')).map(each => (
      <MenuItem key={each.id} value={each.id}>{competitionTitle(each)}{each.id === current ? ' (ez a feladatsor)' : ''}</MenuItem>
    )),
  ];
}
