import { ChangeEvent, useState } from 'react';
import { Stack } from '@mui/system';
import {
  Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, InputAdornment, TextField, Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useSnackbar } from 'notistack';
import type { CompetitionConfig, Language, Problem } from 'schemas';
import type { BundleEntryDto, BundleImportResultDto } from '../dto/TeamStateDto';
import { useImportCompetitions } from '../hooks/user-hooks';
import { useErrorMessage } from '../utils/error-message';
import { windowTimeNow } from '../utils/window-time';
import { BORDER, DANGER, MUTED } from './adminStyles';
import {
  type ProblemChange, type ReviewedBundle, type WindowFields, problemChanges, windowFields, withWindows,
} from './bundle-review';
import { rulesLines } from './CompetitionEditPage';
import { competitionTitle, slug } from './CompetitionTable';
import { Card, ReviewMessages, WARNING } from './EditPageParts';

/// Where competitions and their problems come in from a bundle file: the JSON
/// of a bank file's two maps. The file goes to the server as a dry run first,
/// and its review says what the import creates, what it leaves as it is, and
/// what it overwrites, with the start windows to set for this server; Save
/// sends it again to be written. The server writes all of it or none of it.
export function CompetitionImport(props: { onImported: () => void }) {
  const theme = useTheme();
  const importCompetitions = useImportCompetitions();
  const { enqueueSnackbar } = useSnackbar();
  const errorMessage = useErrorMessage();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [review, setReview] = useState<Review | null>(null);

  const onPick = (event: ChangeEvent<HTMLInputElement>) => {
    setFile(event.target.files?.[0] ?? null);
    setErrors([]);
    // Picking the same file again, once fixed, should still fire a change.
    event.target.value = '';
  };

  const send = async (bundle: unknown, dryRun: boolean) => {
    setBusy(true);
    try {
      return await importCompetitions(bundle, { dryRun });
    } catch (e: unknown) {
      enqueueSnackbar(errorMessage(e), { variant: 'error' });
      return undefined;
    } finally {
      setBusy(false);
    }
  };

  const toReview = async (picked: File) => {
    let bundle: unknown;
    try {
      bundle = JSON.parse(await picked.text());
    } catch {
      setErrors([`A fájl nem érvényes JSON: ${picked.name}`]);
      return;
    }
    const result = await send(bundle, true);
    if (result === undefined) return;
    // Refused before the database was read: there is nothing to review, only
    // the file to mend.
    if (result.competitions.length === 0 && result.problems.length === 0) {
      setErrors(result.errors);
      enqueueSnackbar('Semmi sem került be.', { variant: 'error' });
      return;
    }
    const read = bundle as ReviewedBundle;
    setErrors([]);
    setReview({
      fileName: picked.name, bundle: read, result,
      windows: Object.fromEntries(Object.entries(read.competitions).map(([id, each]) => [id, windowFields(each.startWindow)])),
      checked: true,
    });
  };

  const recheck = async (current: Review) => {
    const result = await send(withWindows(current.bundle, current.windows), true);
    if (result !== undefined) setReview({ ...current, result, checked: true });
  };

  const save = async (current: Review) => {
    const result = await send(withWindows(current.bundle, current.windows), false);
    if (result === undefined) return;
    if (!result.written) {
      // What changed since the dry run, a team starting say, is the report's to say.
      setReview({ ...current, result, checked: true });
      return;
    }
    setReview(null);
    setFile(null);
    props.onImported();
    enqueueSnackbar(`Mentve: ${countsText(result)}.`, { variant: 'success' });
  };

  return (
    <Stack sx={{ gap: '16px' }}>
      <Stack component="h3" sx={{ margin: 0, fontSize: 18, fontWeight: 500 }}>Versenyek importálása</Stack>
      <Stack sx={{ fontSize: 14 }}>
        Versenycsomag: .json fájl a versenyekkel és a feladataikkal. Mentés előtt ellenőrizheted, mi kerül be új
        versenyként vagy feladatként, mi marad változatlan, mert a szerveren már ugyanígy megvan, és mit ír felül, mert
        a szerveren másképp van meg; az indítási ablakok itt beállíthatók. Vagy minden bekerül belőle, vagy semmi. A
        bekerült versenyek a Versenyek fülön „adatbázis” tárolásúak, és rögtön lehet résztvevőket importálni beléjük.
      </Stack>
      <Stack sx={{ flexDirection: 'row', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <Button variant="outlined" color="primary" component="label" disabled={busy}>
          Fájl kiválasztása
          <input type="file" accept=".json" hidden data-testid="importCompetitionsFile" onChange={onPick}/>
        </Button>
        <Stack>{file?.name ?? 'Nincs kiválasztott fájl.'}</Stack>
        <Button
          variant="contained"
          color="primary"
          disabled={busy || file === null}
          onClick={() => { if (file !== null) void toReview(file); }}
        >
          {busy && review === null ? 'Ellenőrzés…' : 'Tovább: ellenőrzés'}
        </Button>
      </Stack>
      {errors.length > 0 && (
        <Stack sx={{ gap: '4px' }}>
          <Stack sx={{ fontSize: 14 }}>Hibák:</Stack>
          <Stack
            component="ul"
            data-testid="importCompetitionsErrors"
            sx={{ margin: 0, maxHeight: '300px', overflowY: 'auto', fontFamily: 'monospace', fontSize: 13 }}
          >
            {errors.map((error, index) => (
              <li key={index} style={{ color: theme.palette.error.main }}>{error}</li>
            ))}
          </Stack>
        </Stack>
      )}
      {review !== null && <BundleReview review={review} busy={busy}
        onWindow={(id, fields) => { setReview({ ...review, windows: { ...review.windows, [id]: fields }, checked: false }); }}
        onCancel={() => { setReview(null); }}
        onRecheck={() => { void recheck(review); }}
        onSave={() => { void save(review); }}/>}
    </Stack>
  );
}

interface Review {
  fileName: string;
  /// The bundle as its file has it; the windows below replace its own.
  bundle: ReviewedBundle;
  result: BundleImportResultDto;
  windows: Record<string, WindowFields>;
  /// Whether `result` is the dry run of the windows as they are now.
  checked: boolean;
}

const STATUS_TEXT: Record<BundleEntryDto<unknown>['status'], string> = {
  new: 'új',
  same: 'változatlan: a szerveren már ugyanígy megvan',
  changed: 'felülírja a szerveren lévőt',
};

/// How many of the bundle's competitions and problems the import creates and
/// overwrites, for the review's summary and the snackbar after Save.
function countsText({ competitions, problems }: Pick<BundleImportResultDto, 'competitions' | 'problems'>): string {
  const counts = (entries: BundleEntryDto<unknown>[], noun: string) => {
    const of = (status: string) => entries.filter(each => each.status === status).length;
    return `${of('new')} új, ${of('changed')} felülírt, ${of('same')} változatlan ${noun}`;
  };
  return `${counts(competitions, 'verseny')}; ${counts(problems, 'feladat')}`;
}

function BundleReview(props: {
  review: Review, busy: boolean, onWindow: (id: string, fields: WindowFields) => void,
  onCancel: () => void, onRecheck: () => void, onSave: () => void,
}) {
  const { bundle, result, windows, checked } = props.review;
  const { errors, warnings } = result;
  const unchangedProblems = result.problems.filter(({ status }) => status === 'same');
  return (
    <Dialog open fullWidth maxWidth="lg" scroll="paper" onClose={props.onCancel} aria-labelledby="bundle-review-title">
      <DialogTitle id="bundle-review-title">Versenycsomag ellenőrzése: {props.review.fileName}</DialogTitle>
      <DialogContent dividers>
        <Stack sx={{ gap: '18px' }}>
          <Typography sx={{ fontSize: '14px' }}>{countsText(result)}.</Typography>
          {checked && <ReviewMessages errors={errors} warnings={warnings}/>}
          <Card title="Versenyek">
            {result.competitions.map(entry => (
              <CompetitionEntry key={entry.id} entry={entry} competition={{ ...bundle.competitions[entry.id], id: entry.id }}
                fields={windows[entry.id] ?? windowFields(undefined)}
                onWindow={(fields) => { props.onWindow(entry.id, fields); }}/>
            ))}
          </Card>
          {result.problems.some(({ status }) => status !== 'same') && <Card title="Feladatok">
            {result.problems.filter(({ status }) => status !== 'same').map(entry => (
              <ProblemEntry key={entry.id} entry={entry} after={bundle.problems[entry.id]}/>
            ))}
          </Card>}
          {unchangedProblems.length > 0 && <Typography sx={{ fontSize: '13px', color: MUTED }}>
            Változatlan feladat{unchangedProblems.length > 1 ? 'ok' : ''}: {unchangedProblems.map(({ id }) => slug(id)).join(', ')}.
          </Typography>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ padding: '16px 24px', gap: '12px', flexWrap: 'wrap' }}>
        {!checked && <Typography sx={{ fontSize: '13px', color: WARNING }}>
          Az indítási ablak változott: ellenőrizd újra.
        </Typography>}
        {checked && errors.length > 0 && <Typography sx={{ fontSize: '13px', color: DANGER }}>
          Előbb javítsd a {errors.length === 1 ? 'hibát' : `${errors.length} hibát`}.
        </Typography>}
        <Button variant="outlined" onClick={props.onCancel} disabled={props.busy}>Mégse</Button>
        {!checked && <Button variant="outlined" onClick={props.onRecheck} disabled={props.busy}>Újraellenőrzés</Button>}
        <Button variant="contained" onClick={props.onSave} disabled={!checked || errors.length > 0 || props.busy}>
          Mentés
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function EntryHeading(props: { title: string, id: string, status: BundleEntryDto<unknown>['status'], startedTeams: number }) {
  return (
    <Stack sx={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: '8px' }}>
      <Typography component="h3" sx={{ fontSize: '15px', fontWeight: 600 }}>{props.title}</Typography>
      <Box component="span" sx={{ fontSize: '13px', color: MUTED, fontFamily: 'monospace' }}>{props.id}</Box>
      <Box component="span" sx={{ fontSize: '13px', color: props.status === 'changed' ? WARNING : MUTED }}>
        · {STATUS_TEXT[props.status]}
        {props.startedTeams > 0 && `, ${props.startedTeams} résztvevő már elindított meccset`}
      </Box>
    </Stack>
  );
}

function CompetitionEntry(props: {
  entry: BundleEntryDto<CompetitionConfig>, competition: CompetitionConfig,
  fields: WindowFields, onWindow: (fields: WindowFields) => void,
}) {
  const { entry, competition, fields } = props;
  const { before } = entry;
  const was = new Map(before === undefined ? [] : rulesLines(before));
  const example = windowTimeNow();
  const storedWindow = before === undefined ? undefined : windowFields(before.startWindow);
  const showsStored = storedWindow !== undefined
    && storedWindow.opensAt === fields.opensAt && storedWindow.closesAt === fields.closesAt;
  const fillNow = (name: string, field: keyof WindowFields) => (
    <InputAdornment position="end">
      <Button size="small" aria-label={`${name}: most`} sx={{ textTransform: 'none' }}
        onClick={() => { props.onWindow({ ...fields, [field]: windowTimeNow() }); }}>Most</Button>
    </InputAdornment>
  );
  return (
    <Stack component="section" aria-label={competitionTitle(competition)}
      sx={{ gap: '10px', paddingBottom: '14px', borderBottom: `1px solid ${BORDER}`, '&:last-child': { borderBottom: 0 } }}>
      <EntryHeading title={competitionTitle(competition)} id={entry.id} status={entry.status} startedTeams={entry.startedTeams}/>
      {before !== undefined && <Box component="dl" sx={{ margin: 0, fontSize: '14px' }}>
        {rulesLines(competition).filter(([name, value]) => was.get(name) !== value).map(([name, value]) => (
          <Stack key={name} sx={{ flexDirection: 'row', gap: '10px', padding: '3px 0' }}>
            <Box component="dt" sx={{ color: MUTED, fontSize: '13px', minWidth: '170px' }}>{name}</Box>
            <Box component="dd" sx={{ margin: 0, whiteSpace: 'pre-wrap' }}>
              {value}<Box component="span" sx={{ color: MUTED }}>{' · eddig: '}{was.get(name) ?? '—'}</Box>
            </Box>
          </Stack>
        ))}
      </Box>}
      <Stack sx={{ flexDirection: 'row', flexWrap: 'wrap', gap: '12px', alignItems: 'flex-start' }}>
        <TextField size="small" label="Indítás ettől" value={fields.opensAt} placeholder={example} sx={{ minWidth: '280px' }}
          slotProps={{ inputLabel: { shrink: true }, input: { endAdornment: fillNow(`${entry.id}: indítás ettől`, 'opensAt') } }}
          onChange={(event) => { props.onWindow({ ...fields, opensAt: event.target.value }); }}/>
        <TextField size="small" label="Indítás eddig (nem kötelező)" value={fields.closesAt} placeholder={example}
          sx={{ minWidth: '280px' }}
          slotProps={{ inputLabel: { shrink: true }, input: { endAdornment: fillNow(`${entry.id}: indítás eddig`, 'closesAt') } }}
          onChange={(event) => { props.onWindow({ ...fields, closesAt: event.target.value }); }}/>
        {storedWindow !== undefined && !showsStored && <Button size="small" sx={{ marginTop: '4px' }}
          onClick={() => { props.onWindow(storedWindow); }}>A szerveren lévő ablak</Button>}
      </Stack>
    </Stack>
  );
}

const LANGUAGE_NAMES: Record<Language, string> = { hu: 'magyar', en: 'angol' };

function changeName(change: ProblemChange): string {
  if (change.field === 'answer') return 'Válasz';
  return `${change.field === 'text' ? 'Szöveg' : 'Kép'} (${LANGUAGE_NAMES[change.language]})`;
}

function ProblemEntry(props: { entry: BundleEntryDto<Problem>, after: ReviewedBundle['problems'][string] }) {
  const { entry, after } = props;
  const { before } = entry;
  const shown = (value: string | number | undefined) => value === undefined ? 'nincs' : String(value);
  return (
    <Stack component="section" aria-label={slug(entry.id)}
      sx={{ gap: '8px', paddingBottom: '14px', borderBottom: `1px solid ${BORDER}`, '&:last-child': { borderBottom: 0 } }}>
      <EntryHeading title={slug(entry.id)} id={entry.id} status={entry.status} startedTeams={entry.startedTeams}/>
      {before === undefined
        ? <Typography sx={{ fontSize: '14px' }}>Válasz: {after.answer}</Typography>
        : problemChanges(before, after).map(change => (
          <Box key={changeName(change)} sx={{ display: 'grid', gap: '6px 12px', fontSize: '14px',
            gridTemplateColumns: { xs: '1fr', md: '170px minmax(0, 1fr) minmax(0, 1fr)' } }}>
            <Box sx={{ color: MUTED, fontSize: '13px' }}>{changeName(change)}</Box>
            <Box sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
              <Box component="span" sx={{ color: MUTED, fontSize: '12px' }}>eddig: </Box>{shown(change.before)}
            </Box>
            <Box sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
              <Box component="span" sx={{ color: MUTED, fontSize: '12px' }}>most: </Box>{shown(change.after)}
            </Box>
          </Box>
        ))}
    </Stack>
  );
}
