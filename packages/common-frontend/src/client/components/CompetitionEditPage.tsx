import {
  Box, Button, Checkbox, FormControlLabel, FormGroup, FormLabel, InputAdornment, Link, MenuItem, TextField, ToggleButton,
  ToggleButtonGroup, Typography,
} from '@mui/material';
import { Stack } from '@mui/system';
import { useSnackbar } from 'notistack';
import { useEffect, useRef, useState } from 'react';
import useSWR from 'swr';
import type { CompetitionConfig, Language, Problem, StartWindow } from 'schemas';
import { ENTITY_SLUG_PATTERN, LANGUAGES, ROUNDS, editionSchoolYear, randomIdPart, validateStartWindow } from 'schemas';
import type { AdminCompetitionDto, CompetitionWriteResultDto } from '../dto/TeamStateDto';
import { useCompetition, useCreateCompetition, useImageUpload, useSaveCompetition, useStrategyGameIds } from '../hooks/user-hooks';
import { useErrorMessage } from '../utils/error-message';
import { windowText, windowTimeNow } from '../utils/window-time';
import { BORDER, DANGER, MUTED } from './adminStyles';
import { Card, ReviewMessages, Steps, WARNING, useLeaveWarning } from './EditPageParts';
import { ROUND_NAMES, SAVED_PARAM, competitionTitle, slug } from './CompetitionTable';
import { useAdminArea, useAdminPaths } from './admin-area';
import {
  type FieldErrors, type SettingsForm, competitionFromForm, currentEdition, newSettingsForm, settingsForm, shortSlug, suggestedSlug,
} from './competition-form';
import { Loading } from './Loading';
import { brokenImageWarnings } from './ProblemContentCards';
import { RelayEditor, type RelayEntriesUpdate } from './RelayEditor';
import { type EntryErrors, type RelayEntryForm, entryProblemId, relayForm, relayFromForm, withSlugsOfNames } from './relay-form';

// A competition's edit page, /admin/competition/:id/edit: its settings and its
// relay's problems (RelayEditor.tsx), then a review of what the server says
// of them, then Save. Nothing is written before Save, the new problems the
// relay brings included, and the draft lives in this page alone. One held in
// code changes only with a deploy, its start window aside: the same form
// shows it, every field but the window's read-only, so a window is set in one
// place for both. A new competition, /admin/competition/new, is made on the same
// page from an empty draft (`NewCompetitionPage`), its id's slug editable
// until the save.

const LANGUAGE_NAMES: Record<Language, string> = { hu: 'magyar', en: 'angol' };

export function CompetitionEditPage(props: { competitionId: string }) {
  const errorMessage = useErrorMessage();
  const getCompetition = useCompetition();
  const { data, error } = useSWR(['team/admin/competitions', props.competitionId],
    ([, id]) => getCompetition(id), { revalidateOnFocus: false });
  return (
    <Stack sx={{ padding: '10px', gap: '20px' }} data-testid="competitionEditPage">
      {error !== undefined && <Typography role="alert" color="error">{errorMessage(error)}</Typography>}
      {data === undefined && error === undefined && <Loading/>}
      {data !== undefined && <CompetitionEditor data={data}/>}
    </Stack>
  );
}

/// A new competition's draft. Its `id` is empty: the id is the form's to
/// settle until the save, and an empty one names no competition, so a problem
/// editor opened from the relay returns to none (`adminPath` in Main.tsx).
const NEW_DRAFT: CompetitionConfig =
  { id: '', languages: ['hu'], metadata: { kind: 'competition', edition: 0, round: 'online', category: '' } };

/// The page of a competition not yet saved: the edit page with an empty draft.
export function NewCompetitionPage() {
  const errorMessage = useErrorMessage();
  const getStrategyGameIds = useStrategyGameIds();
  const { data: strategyGameIds, error } = useSWR('team/admin/strategy-games', getStrategyGameIds,
    { revalidateOnFocus: false });
  return (
    <Stack sx={{ padding: '10px', gap: '20px' }} data-testid="newCompetitionPage">
      {error !== undefined && <Typography role="alert" color="error">{errorMessage(error)}</Typography>}
      {strategyGameIds === undefined && error === undefined && <Loading/>}
      {strategyGameIds !== undefined && <CompetitionEditor creating data={{
        id: '', metadata: NEW_DRAFT.metadata, storedIn: 'database', startWindow: null, configStartWindow: null,
        competition: NEW_DRAFT, relayProblems: [], strategyGameIds, startedTeams: 0,
      }}/>}
    </Stack>
  );
}

function Breadcrumb(props: { data: AdminCompetitionDto, dirty: boolean, creating: boolean }) {
  const paths = useAdminPaths();
  const { teacher } = useAdminArea();
  return (
    <Stack sx={{ flexDirection: 'row', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
      <Box component="nav" aria-label="Útvonal" sx={{ fontSize: '14px', color: MUTED }}>
        <Link href={paths.competitions}>{teacher ? 'Feladatsorok' : 'Versenyek'}</Link>
        {props.creating ? ` › ${teacher ? 'Új feladatsor' : 'Új verseny'}` : <>
          {' › '}<Link href={paths.competition(props.data.id)}>{competitionTitle(props.data)}</Link> › Szerkesztés
        </>}
      </Box>
      {props.dirty && <Box sx={{ marginLeft: 'auto', fontSize: '13px', color: WARNING }}>● Mentetlen változások</Box>}
    </Stack>
  );
}

/// Every language's text empty.
const noTexts = Object.fromEntries(LANGUAGES.map(language => [language, ''])) as Record<Language, string>;

const SLUG_RULE = 'Kisbetűk és számjegyek, a szavak között egy-egy kötőjel.';
const NO_SLUG = 'Adj meg címkét, vagy írj ide nevet.';
/// The slug of a teacher's set whose title has no letter or digit a slug takes.
const TEACHER_SLUG = 'feladatsor';

function CompetitionEditor({ data, creating = false }: { data: AdminCompetitionDto, creating?: boolean }) {
  const errorMessage = useErrorMessage();
  const saveCompetition = useSaveCompetition();
  const createCompetition = useCreateCompetition();
  const { enqueueSnackbar } = useSnackbar();
  const paths = useAdminPaths();
  const { teacher } = useAdminArea();
  // The window in force: for one held in code, the one set apart from its
  // config where there is one. A teacher's is a relay of the Egyéb kind, as
  // the server takes only that from a teacher (`teacherCompetitionErrors`).
  // It has no start window either: whoever has a join code may start.
  // A stored one that differs opens with that as a change, for the save to make.
  const asTeacher = (settings: SettingsForm): SettingsForm => !teacher ? settings : {
    ...settings, kind: 'other', hasRelay: true, hasStrategy: false, languages: ['hu'], advancingPoints: '',
    opensAt: '', closesAt: '',
    label: { ...noTexts, hu: settings.label.hu }, finishMessage: noTexts,
  };
  const [initial] = useState(() => creating ? asTeacher(newSettingsForm())
    : settingsForm({ ...data.competition, startWindow: data.startWindow ?? undefined }));
  const [form, setForm] = useState(() => asTeacher(initial));
  const [initialRelay] = useState(() => relayForm(data.competition.relay));
  const [relay, setRelay] = useState(initialRelay);
  // Whether Tovább has been pressed: from then on an empty field the form
  // needs is an error too, not only one whose text is wrong.
  const [attempted, setAttempted] = useState(false);
  // Bumped by a Tovább the form's own errors stop, to bring the first in view.
  const [focusRequest, setFocusRequest] = useState(0);
  const [review, setReview] = useState<Review | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  // A new competition's id: a random part drawn once, and a slug that follows
  // the settings (`suggestedSlug`) while its field is empty.
  const [random] = useState(randomIdPart);
  const [typedSlug, setTypedSlug] = useState('');
  const idSlug = teacher ? shortSlug(form.label.hu) || TEACHER_SLUG : typedSlug.trim() || suggestedSlug(form);
  const id = creating ? `${random}--${idSlug}` : data.id;
  // Whether each image URL of a new problem loaded in its preview.
  const [loads, setLoads] = useState<Record<string, boolean>>({});
  const broken = (url: string) => url !== '' && loads[url] === false;
  const dirty = !saved && (JSON.stringify([form, relay]) !== JSON.stringify([initial, initialRelay]) || typedSlug !== '');
  const leaving = useLeaveWarning(dirty);

  const update = (change: Partial<SettingsForm>) => { setForm(current => ({ ...current, ...change })); };

  // What the form reads as, every render, so an error shows as it is typed.
  // A relay turned off takes the problems it would have brought with it.
  const relayAsRead = teacher ? withSlugsOfNames(relay) : relay;
  const relayRead = form.hasRelay ? relayFromForm(relayAsRead) : { problems: [], created: [] };
  const read = competitionFromForm(form, { ...data.competition, id }, 'errors' in relayRead ? [] : relayRead.problems);
  const slugError = !creating ? undefined : idSlug === '' ? NO_SLUG : ENTITY_SLUG_PATTERN.test(idSlug) ? undefined : SLUG_RULE;
  const untitled = teacher && form.label.hu.trim() === '';
  const blocked = 'fieldErrors' in read || 'errors' in relayRead || slugError !== undefined || untitled;
  // Before Tovább, only what was typed wrong: an empty field is one not filled in yet.
  const typed = (text: string) => attempted || text.trim() !== '';
  const fieldErrors: FieldErrors = Object.fromEntries(Object.entries('fieldErrors' in read ? read.fieldErrors : {})
    .filter(([field]) => typed(form[field as keyof FieldErrors])));
  const relayErrors: Record<string, EntryErrors> = Object.fromEntries(relay.flatMap((entry) => {
    const errors = 'errors' in relayRead ? relayRead.errors[entry.key] : undefined;
    if (errors === undefined) return [];
    const shown: EntryErrors = {
      ...typed(entry.points) && errors.points !== undefined && { points: errors.points },
      ...typed(entry.created?.slug ?? '') && errors.slug !== undefined && { slug: errors.slug },
      ...typed(entry.created?.problem.answer ?? '') && errors.answer !== undefined && { answer: errors.answer },
    };
    return Object.keys(shown).length === 0 ? [] : [[entry.key, shown]];
  }));
  const shownSlugError = slugError === NO_SLUG && !attempted ? undefined : slugError;

  const send = async (change: Omit<Review, 'result'>, dryRun: boolean) => {
    setBusy(true);
    try {
      return await (creating ? createCompetition : saveCompetition)(change, { dryRun });
    } catch (e: unknown) {
      enqueueSnackbar(errorMessage(e), { variant: 'error' });
      return undefined;
    } finally {
      setBusy(false);
    }
  };

  const toReview = async () => {
    setAttempted(true);
    if (blocked) {
      setFocusRequest(current => current + 1);
      return;
    }
    if ('fieldErrors' in read || 'errors' in relayRead) return;
    const change = { competition: read.competition, problems: relayRead.created };
    const result = await send(change, true);
    if (result !== undefined) setReview({ ...change, result });
  };

  const save = async () => {
    if (review === null) return;
    const result = await send({ competition: review.competition, problems: review.problems }, false);
    if (result === undefined) return;
    if (!result.written) {
      // What changed since the dry run, a team starting say, is the report's to say.
      setReview({ ...review, result });
      return;
    }
    setSaved(true);
    leaving.current = true;
    // The competition's page says it was saved: a snackbar here would go with
    // the page it is shown on.
    window.location.assign(`${paths.competition(review.competition.id)}?${SAVED_PARAM}=1`);
  };

  return <>
    <Breadcrumb data={data} dirty={dirty} creating={creating}/>
    <Typography component="h1" sx={{ fontSize: '24px', fontWeight: 600 }}>
      {!creating ? competitionTitle(data) : teacher ? 'Új feladatsor' : 'Új verseny'}
    </Typography>
    <Steps names={['Beállítások', 'Ellenőrzés és mentés']} step={review === null ? 1 : 2}/>
    {review === null
      ? <SettingsStep form={form} update={update} fieldErrors={fieldErrors} data={data} busy={busy} dirty={dirty}
        focusRequest={focusRequest} blocked={blocked && attempted} untitled={untitled && attempted}
        idField={creating ? { typed: typedSlug, suggested: suggestedSlug(form), id, error: shownSlugError, onChange: setTypedSlug }
          : undefined}
        relay={relay} setRelay={setRelay} relayErrors={relayErrors} broken={broken}
        onPictureLoad={(url, loaded) => { setLoads(current => ({ ...current, [url]: loaded })); }}
        onNext={() => { void toReview(); }}/>
      : <ReviewStep review={review} relay={relayAsRead} data={data} busy={busy}
        brokenImages={relay.flatMap((entry, index) => entry.created === undefined ? []
          : brokenImageWarnings(entry.created.problem.content, broken, teacher, `A váltó ${index + 1}. feladata: `))}
        onBack={() => { setReview(null); }} onSave={() => { void save(); }}/>}
  </>;
}

/// The editions the form offers, newest first: up to next year's, and the
/// one stored, should it be later.
function editionChoices(stored: string): number[] {
  const last = Math.max(currentEdition() + 1, Number(stored) || 0);
  return Array.from({ length: last }, (_, index) => last - index);
}

const fieldRow = { display: 'grid', gap: '16px', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))',
  md: 'repeat(4, minmax(0, 1fr))' } };

function SettingsStep(props: {
  form: SettingsForm, update: (change: Partial<SettingsForm>) => void, fieldErrors: FieldErrors,
  data: AdminCompetitionDto, busy: boolean, dirty: boolean, onNext: () => void,
  /** Bumped when Tovább is refused for the form's own errors: the first one is focused. */
  focusRequest: number,
  /** Whether such errors keep Tovább from going on, said beside it. */
  blocked: boolean,
  /** Whether to ask for the title a teacher's set lacks. */
  untitled: boolean,
  /** A new competition's: the slug of its id, which stays editable until the save; empty, the suggested one. */
  idField?: { typed: string, suggested: string, id: string, error: string | undefined, onChange: (slug: string) => void },
  relay: RelayEntryForm[], setRelay: RelayEntriesUpdate, relayErrors: Record<string, EntryErrors>,
  broken: (url: string) => boolean, onPictureLoad: (url: string, loaded: boolean) => void,
}) {
  const { form, update, fieldErrors, idField } = props;
  const paths = useAdminPaths();
  const { teacher } = useAdminArea();
  // A new competition has nothing to differ from: its empty draft goes on to
  // the review too, which says what it lacks.
  const canGoOn = props.dirty || idField !== undefined;
  // An upload under way would put its URL in the relay after the review took it.
  const { uploader, uploading } = useImageUpload();
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (props.focusRequest === 0) return;
    // Focusing scrolls the field into view, which may be far above the button.
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [props.focusRequest]);
  const example = windowTimeNow();
  // The stored id, should it name a game no longer registered: the validator
  // says so in the review, and the select still shows what is stored.
  const gameIds = [...new Set([...props.data.strategyGameIds, ...form.gameId === '' ? [] : [form.gameId]])].sort();
  const inCode = props.data.storedIn === 'code';
  const codeWindow = props.data.configStartWindow ?? null;
  const showsCodeWindow = form.opensAt === (codeWindow?.opensAt ?? '') && form.closesAt === (codeWindow?.closesAt ?? '');
  // The current time, in the format the fields take: a value to start from,
  // since the placeholder goes once typing starts.
  const fillNow = (name: string, field: 'opensAt' | 'closesAt') => (
    <InputAdornment position="end">
      <Button size="small" aria-label={`${name}: most`} sx={{ textTransform: 'none' }}
        onClick={() => { update({ [field]: windowTimeNow() }); }}>Most</Button>
    </InputAdornment>
  );
  const languageText = (field: 'label' | 'finishMessage', language: Language, value: string) => {
    update({ [field]: { ...form[field], [language]: value } });
  };

  return (
    <Stack component="form" ref={formRef} sx={{ gap: '20px' }} noValidate
      onSubmit={(event) => { event.preventDefault(); if (canGoOn && !uploading) props.onNext(); }}>
      {inCode && <Typography role="note" sx={{ fontSize: '14px', backgroundColor: '#fff', border: `1px solid ${BORDER}`,
        borderRadius: '8px', padding: '16px 24px' }}>
        A kódban tárolt verseny csak telepítéssel változik, az indítási ablaka kivételével: itt csak az módosítható.
      </Typography>}
      {teacher && props.data.startWindow != null && <Typography role="note" sx={{ fontSize: '14px', backgroundColor: '#fff',
        border: `1px solid ${BORDER}`, borderRadius: '8px', padding: '16px 24px' }}>
        A feladatsor versenyként most csak ekkor indítható: {windowText(props.data.startWindow)}. Ez a korlát a mentéssel
        megszűnik: utána bármikor elindíthatja, akinek van belépőkódja.
      </Typography>}
      <Card title="Alapadatok">
        {!teacher && <Stack sx={{ flexDirection: 'row', gap: '12px', alignItems: 'center', flexWrap: 'wrap', fontSize: '14px' }}>
          <Box component="span" id="kind-label" sx={{ color: MUTED }}>Fajta</Box>
          <ToggleButtonGroup exclusive size="small" color="primary" value={form.kind} aria-labelledby="kind-label" disabled={inCode}
            onChange={(_, kind: SettingsForm['kind'] | null) => { if (kind !== null) update({ kind }); }}>
            <ToggleButton value="competition">Dürer-forduló</ToggleButton>
            <ToggleButton value="other">Egyéb</ToggleButton>
          </ToggleButtonGroup>
        </Stack>}
        {form.kind === 'competition' && <Box sx={fieldRow}>
          <TextField select label="Kiadás" value={form.edition} disabled={inCode} error={fieldErrors.edition !== undefined}
            helperText={fieldErrors.edition === undefined ? ' ' : 'Válassz kiadást.'}
            onChange={(event) => { update({ edition: event.target.value }); }}>
            <MenuItem value="" disabled>Válassz</MenuItem>
            {editionChoices(form.edition).map(edition => (
              <MenuItem key={edition} value={String(edition)}>{edition}. ({editionSchoolYear(edition)})</MenuItem>
            ))}
          </TextField>
          <TextField select label="Forduló" value={form.round} disabled={inCode}
            onChange={(event) => { update({ round: event.target.value as SettingsForm['round'] }); }}>
            {ROUNDS.map(round => <MenuItem key={round} value={round}>{ROUND_NAMES[round]}</MenuItem>)}
          </TextField>
          <TextField label="Kategória" value={form.category} disabled={inCode} helperText="A, B, C, D, E, akár C+, D+, E+"
            onChange={(event) => { update({ category: event.target.value }); }}/>
        </Box>}
        <Box sx={{ ...fieldRow, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' } }}>
          {(teacher ? ['hu' as const] : LANGUAGES).map(language => (
            <TextField key={language} value={form.label[language]} disabled={inCode}
              slotProps={{ inputLabel: { shrink: true } }}
              error={props.untitled} helperText={props.untitled ? 'Adj címet a feladatsornak.' : undefined}
              label={teacher ? 'A feladatsor címe' : `Címke, ${LANGUAGE_NAMES[language]}${form.kind === 'competition' ? ' (nem kötelező)' : ''}`}
              onChange={(event) => { languageText('label', language, event.target.value); }}/>
          ))}
        </Box>
        <Stack sx={{ flexDirection: 'row', gap: '24px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          {!teacher && <Box component="fieldset" sx={{ border: 0, padding: 0, margin: 0 }}>
            <FormLabel component="legend" sx={{ fontSize: '13px' }}>Nyelvek</FormLabel>
            <FormGroup row>
              {LANGUAGES.map(language => (
                <FormControlLabel key={language} label={LANGUAGE_NAMES[language]} control={
                  <Checkbox checked={form.languages.includes(language)} disabled={inCode} onChange={(event) => {
                    update({ languages: event.target.checked ? [...form.languages, language]
                      : form.languages.filter(each => each !== language) });
                  }}/>
                }/>
              ))}
            </FormGroup>
          </Box>}
          {/* A teacher's follows the title, and is shown on the set's own page. */}
          {!teacher && (idField === undefined
            ? <TextField label="Azonosító" value={props.data.id} disabled helperText="Mentés után nem változik."
              sx={{ flex: '1 1 320px' }} slotProps={{ htmlInput: { style: { fontFamily: 'monospace' } } }}/>
            : <TextField label="Név az azonosítóban" value={idField.typed} sx={{ flex: '1 1 320px' }}
              error={idField.error !== undefined} placeholder={idField.suggested}
              helperText={idField.error ?? (idField.typed.trim() === '' && idField.suggested === '' ? 'Üresen a címkéből készül.'
                : `Azonosító: ${idField.id} (mentés után nem változik)`)}
              slotProps={{ inputLabel: { shrink: true }, htmlInput: { style: { fontFamily: 'monospace' } } }}
              onChange={(event) => { idField.onChange(event.target.value); }}/>)}
        </Stack>
      </Card>

      <Card title="Váltó" action={!teacher &&
        <FormControlLabel label="Van váltó" control={
          <Checkbox checked={form.hasRelay} disabled={inCode} onChange={(event) => { update({ hasRelay: event.target.checked }); }}/>
        }/>
      }>
        {form.hasRelay && <>
          <Box sx={fieldRow}>
            <TextField label="Időtartam (perc)" value={form.relayMinutes} disabled={inCode} error={fieldErrors.relayMinutes !== undefined}
              helperText={fieldErrors.relayMinutes} onChange={(event) => { update({ relayMinutes: event.target.value }); }}/>
          </Box>
          <RelayEditor entries={props.relay} setEntries={props.setRelay} errors={props.relayErrors} data={props.data}
            locked={inCode} broken={props.broken} onPictureLoad={props.onPictureLoad}
            uploader={uploader}/>
        </>}
      </Card>

      {!teacher && <Card title="Stratégiás játék" action={
        <FormControlLabel label="Van stratégiás játék" control={
          <Checkbox checked={form.hasStrategy} disabled={inCode} onChange={(event) => { update({ hasStrategy: event.target.checked }); }}/>
        }/>
      }>
        {form.hasStrategy && <Box sx={fieldRow}>
          <TextField select label="Játék azonosítója" value={form.gameId} disabled={inCode} sx={{ gridColumn: { md: 'span 2' } }}
            onChange={(event) => { update({ gameId: event.target.value }); }}>
            {gameIds.map(id => <MenuItem key={id} value={id}>{id}</MenuItem>)}
          </TextField>
          <TextField label="Időtartam (perc)" value={form.strategyMinutes} disabled={inCode} error={fieldErrors.strategyMinutes !== undefined}
            helperText={fieldErrors.strategyMinutes}
            onChange={(event) => { update({ strategyMinutes: event.target.value }); }}/>
        </Box>}
      </Card>}

      {!teacher && <Card title="Forduló menete" action={inCode && !showsCodeWindow &&
        <Button size="small" onClick={() => { update({ opensAt: codeWindow?.opensAt ?? '', closesAt: codeWindow?.closesAt ?? '' }); }}>
          Vissza a kódbeli ablakhoz
        </Button>}>
        <Box sx={{ ...fieldRow, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' } }}>
          <TextField label="Indítás ettől" value={form.opensAt} placeholder={example}
            helperText="Időzónás időpont. Üresen: bármikor indítható."
            slotProps={{ inputLabel: { shrink: true }, input: { endAdornment: fillNow('Indítás ettől', 'opensAt') } }}
            onChange={(event) => { update({ opensAt: event.target.value }); }}/>
          <TextField label="Indítás eddig (nem kötelező)" value={form.closesAt} placeholder={example}
            helperText="Üresen: a kezdete után bármikor."
            slotProps={{ inputLabel: { shrink: true }, input: { endAdornment: fillNow('Indítás eddig', 'closesAt') } }}
            onChange={(event) => { update({ closesAt: event.target.value }); }}/>
          <TextField label="Továbbjutási pontszám (nem kötelező)" value={form.advancingPoints} disabled={inCode}
            error={fieldErrors.advancingPoints !== undefined}
            helperText={fieldErrors.advancingPoints ?? 'A szabályok oldal írja ki, más nem dönt belőle.'}
            slotProps={{ inputLabel: { shrink: true } }}
            onChange={(event) => { update({ advancingPoints: event.target.value }); }}/>
        </Box>
        {inCode && <Typography sx={{ fontSize: '12px', color: MUTED }}>
          {showsCodeWindow ? 'Ez a kódbeli ablak.' : `A kódbeli ablak: ${windowText(codeWindow)}.`}
        </Typography>}
        <Box sx={{ ...fieldRow, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' } }}>
          {LANGUAGES.map(language => (
            <TextField key={language} multiline minRows={3} value={form.finishMessage[language]} disabled={inCode}
              slotProps={{ inputLabel: { shrink: true } }}
              label={`Záróüzenet, ${LANGUAGE_NAMES[language]} (nem kötelező)`}
              placeholder={language === 'hu' ? 'Üres: az online forduló szokásos köszönete és az eredmények csütörtöki közzététele.'
                : 'Üres: a másik nyelvé látszik.'}
              onChange={(event) => { languageText('finishMessage', language, event.target.value); }}/>
          ))}
        </Box>
      </Card>}

      <Stack sx={{ flexDirection: 'row', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <Button variant="outlined" href={idField === undefined ? paths.competition(props.data.id) : paths.competitions}>
          Mégse
        </Button>
        <Stack sx={{ flexDirection: 'row', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          {!canGoOn && <Typography sx={{ fontSize: '13px', color: MUTED }}>Még nincs mit menteni.</Typography>}
          {props.blocked && <Typography role="alert" sx={{ fontSize: '13px', color: DANGER }}>
            Előbb javítsd a pirossal jelölt mezőket.
          </Typography>}
          <Button variant="contained" type="submit" disabled={props.busy || uploading || !canGoOn}>Tovább: ellenőrzés</Button>
        </Stack>
      </Stack>
      <Typography sx={{ fontSize: '12px', color: MUTED }}>
        Semmi nem kerül az adatbázisba a mentésig. A félkész változtatás csak ezen az oldalon marad meg.
      </Typography>
    </Stack>
  );
}

/// The window as the rules page reads it out, or, where it breaks the rules,
/// as typed: a time that does not parse cannot be read out, and the review's
/// errors say what is wrong with it.
function startText(window: StartWindow | undefined): string {
  if (window === undefined || validateStartWindow(window).length === 0) return windowText(window ?? null);
  return `hibás: ${window.opensAt || '(nincs kezdete)'}${window.closesAt === undefined ? '' : ` – ${window.closesAt}`}`;
}

/// What the rules page and the end of the round tell a team, line by line;
/// for a teacher's, only what a teacher sets (`teacherCompetitionErrors`).
export function rulesLines(competition: CompetitionConfig, teacher = false): [string, string][] {
  const { relay, strategy } = competition;
  const languages = competition.languages.map(each => LANGUAGE_NAMES[each]);
  const finish = competition.finishMessage;
  if (teacher) return [['Váltó', relayLine(relay)]];
  return [
    ['Nyelv', languages.length > 1 ? `${languages.join(' és ')}, a résztvevő választ` : languages.join('')],
    ['Indítás', startText(competition.startWindow)],
    ['Váltó', relayLine(relay)],
    ['Stratégiás játék', strategy === undefined ? 'nincs' : `${strategy.gameId}, ${strategy.durationMinutes} perc`],
    ['Továbbjutás', competition.advancingPoints === undefined ? 'nem írja ki' : `${competition.advancingPoints} ponttól`],
    ...(finish === undefined ? [['Záróüzenet', 'az online forduló szokásos szövege'] satisfies [string, string]]
      : competition.languages.map((language): [string, string] =>
        [`Záróüzenet (${LANGUAGE_NAMES[language]})`, finish[language] ?? 'a másik nyelvé']))
  ];
}

function relayLine(relay: CompetitionConfig['relay']): string {
  if (relay === undefined) return 'nincs';
  const points = relay.problems.map(each => each.points);
  return `${points.length} feladat, ${relay.durationMinutes} perc, összesen ${points.reduce((sum, each) => sum + each, 0)} pont`
    + (points.length > 0 ? ` (${points.join(', ')})` : '');
}

interface Review {
  competition: CompetitionConfig;
  /** The new problems the relay brings. */
  problems: Problem[];
  result: CompetitionWriteResultDto;
}

function ReviewStep(props: {
  review: Review, relay: RelayEntryForm[], data: AdminCompetitionDto, busy: boolean, brokenImages: string[],
  onBack: () => void, onSave: () => void,
}) {
  const { competition, result: { errors, warnings } } = props.review;
  const before = props.data.competition.relay?.problems ?? [];
  const after = competition.relay?.problems ?? [];
  const relayChanged = JSON.stringify(before) !== JSON.stringify(after);
  const { teacher } = useAdminArea();
  const was = new Map(rulesLines(props.data.competition, teacher));
  return (
    <Stack sx={{ gap: '18px' }}>
      <ReviewMessages errors={errors} warnings={[...warnings, ...props.brokenImages]}/>
      <Card title="Amit a résztvevő a szabályok oldalon lát">
        <Box component="dl" sx={{ margin: 0 }}>
          {rulesLines(competition, teacher).map(([name, value]) => (
            <Stack key={name} sx={{ flexDirection: 'row', gap: '10px', padding: '6px 0', fontSize: '14px',
              borderBottom: `1px solid ${BORDER}`, '&:last-child': { borderBottom: 0 } }}>
              <Box component="dt" sx={{ color: MUTED, fontSize: '13px', minWidth: '170px' }}>{name}</Box>
              <Box component="dd" sx={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                {value}
                {was.has(name) && was.get(name) !== value && <Box component="span" sx={{ color: MUTED }}>
                  {' · eddig: '}{was.get(name)}
                </Box>}
              </Box>
            </Stack>
          ))}
        </Box>
      </Card>
      {relayChanged && <Card title="A váltó feladatai a mentés után">
        <Box component="ol" sx={{ margin: 0, paddingLeft: '24px', fontSize: '14px', display: 'flex', flexDirection: 'column',
          gap: '4px' }}>
          {after.map(({ problemId, points }) => {
            const created = props.review.problems.some(each => each.id === problemId);
            const copyOf = props.relay.find(each => each.created !== undefined && entryProblemId(each) === problemId)
              ?.created?.copyOf;
            const picked = props.relay.some(each => each.picked !== undefined && each.problemId === problemId);
            return (
              <li key={problemId}>
                <span title={problemId}>{slug(problemId)}</span> · {points} pont
                {created && <Box component="span" sx={{ color: MUTED }}>
                  {copyOf === undefined ? ' · új feladat' : ` · másolat, ennek a helyén: ${slug(copyOf.id)}`}
                </Box>}
                {picked && <Box component="span" sx={{ color: MUTED }}> · meglévő feladat, hozzáadva</Box>}
              </li>
            );
          })}
        </Box>
        {before.some(({ problemId }) => !after.some(each => each.problemId === problemId)) &&
          <Typography sx={{ fontSize: '13px', color: MUTED }}>
            Kikerül a váltóból: {before.filter(({ problemId }) => !after.some(each => each.problemId === problemId))
              .map(({ problemId }) => slug(problemId)).join(', ')}. A feladat megmarad, a többi {teacher ? 'feladatsor' : 'verseny'}, amely
            használja, nem változik.
          </Typography>}
      </Card>}
      <Stack sx={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: '12px',
        flexWrap: 'wrap' }}>
        <Button variant="outlined" onClick={props.onBack}>Vissza: beállítások</Button>
        <Stack sx={{ flexDirection: 'row', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          {errors.length > 0 && <Typography sx={{ fontSize: '13px', color: DANGER }}>
            Előbb javítsd a {errors.length === 1 ? 'hibát' : `${errors.length} hibát`}.
          </Typography>}
          <Button variant="contained" disabled={errors.length > 0 || props.busy} onClick={props.onSave}>Mentés</Button>
        </Stack>
      </Stack>
    </Stack>
  );
}
