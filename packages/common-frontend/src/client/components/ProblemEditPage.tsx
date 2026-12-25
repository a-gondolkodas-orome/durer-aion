import { Box, Button, Link, TextField, Typography } from '@mui/material';
import { Stack } from '@mui/system';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import useSWR from 'swr';
import type { Language, Problem } from 'schemas';
import type { AdminProblemDto, ProblemUseDto, ProblemWriteResultDto } from '../dto/TeamStateDto';
import { useCompetition, useDeleteProblem, useImageUpload, useProblem, useSaveProblem } from '../hooks/user-hooks';
import { useErrorMessage } from '../utils/error-message';
import { BORDER, DANGER, MUTED } from './adminStyles';
import { SAVED_PARAM, competitionTitle, slug } from './CompetitionTable';
import { useAdminArea, useAdminPaths } from './admin-area';
import { DeleteButton } from './DeleteButton';
import { Card, ReviewMessages, Steps, WARNING, useLeaveWarning } from './EditPageParts';
import { type DiffPart, wordDiff } from '../utils/word-diff';
import { Loading } from './Loading';
import { ProblemContentCards, brokenImageWarnings } from './ProblemContentCards';
import {
  ANSWER_HINT, type ContentForm, type ProblemChange, type ProblemForm, dropDraft, keepDraft, problemChanges, problemForm, problemFromForm, readDraft,
  relayNeighbours,
} from './problem-form';

// A problem's edit page: each language's LaTeX beside what a team sees, then
// the server's review, then Save. Opened from a competition's page, it goes
// back there and previews the problem at its place in that relay; otherwise
// at its first use, and steps to the relay's previous and next problem,
// keeping an unsaved draft (problem-form.ts says how). Saving one held in
// code puts a copy of it in the database, shown here beside the code's; deleting
// that copy brings the code's back.

const STEPS = ['Feladat', 'Ellenőrzés és mentés'];
const ANSWER_ID = 'problem-answer';

export function ProblemEditPage(props: { competitionId?: string, problemId: string }) {
  const errorMessage = useErrorMessage();
  const getProblem = useProblem();
  const { data, error } = useSWR(['team/admin/problems', props.problemId],
    ([, id]) => getProblem(id), { revalidateOnFocus: false });
  return (
    <Stack sx={{ padding: '10px', gap: '20px' }} data-testid="problemEditPage">
      {error !== undefined && <Typography role="alert" color="error">{errorMessage(error)}</Typography>}
      {data === undefined && error === undefined && <Loading/>}
      {data !== undefined && <ProblemEditor data={data} competitionId={props.competitionId}/>}
    </Stack>
  );
}

/// Whether the problem is shown and not changed here: for a teacher the
/// organisers' (#573), which they use only as their copy.
function readOnly(data: AdminProblemDto): boolean {
  return data.owner === 'organisers';
}

function describeUse(use: ProblemUseDto): string {
  return `${competitionTitle({ id: use.competitionId, metadata: use.metadata })} · ${use.position}. feladat · ${use.points} pont`;
}

function ProblemEditor({ data, competitionId }: { data: AdminProblemDto, competitionId?: string }) {
  const errorMessage = useErrorMessage();
  const saveProblem = useSaveProblem();
  const deleteProblem = useDeleteProblem();
  const { enqueueSnackbar } = useSnackbar();
  const paths = useAdminPaths();
  const { teacher } = useAdminArea();
  const [initial] = useState(() => problemForm(data.problem));
  const [form, setForm] = useState(() => readDraft(data.problem.id, initial) ?? initial);
  useEffect(() => { dropDraft(data.problem.id); }, [data.problem.id]);
  // Whether Tovább has been pressed: from then on an empty answer is an error
  // too, not only one typed wrong.
  const [attempted, setAttempted] = useState(false);
  const [review, setReview] = useState<{ problem: Problem, result: ProblemWriteResultDto } | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  // Whether each image URL loaded in the preview.
  const [loads, setLoads] = useState<Record<string, boolean>>({});
  const dirty = !saved && JSON.stringify(form) !== JSON.stringify(initial);
  const leaving = useLeaveWarning(dirty);
  const back = competitionId === undefined ? paths.problems : paths.competition(competitionId);
  const opener = data.uses.find(use => use.competitionId === competitionId) ?? data.uses[0];
  const broken = (url: string) => url !== '' && loads[url] === false;
  const brokenImages = brokenImageWarnings(form.content, broken, teacher);
  const read = problemFromForm(form, data.problem);
  const answerError = 'answerError' in read && (attempted || form.answer.trim() !== '') ? read.answerError : undefined;

  const send = async (problem: Problem, dryRun: boolean) => {
    setBusy(true);
    try {
      return await saveProblem(problem, { dryRun });
    } catch (e: unknown) {
      enqueueSnackbar(errorMessage(e), { variant: 'error' });
      return undefined;
    } finally {
      setBusy(false);
    }
  };

  const toReview = async () => {
    setAttempted(true);
    if ('answerError' in read) {
      // Focusing scrolls the field into view, should the page be scrolled down.
      document.getElementById(ANSWER_ID)?.focus();
      return;
    }
    const result = await send(read.problem, true);
    if (result !== undefined) setReview({ problem: read.problem, result });
  };

  const save = async () => {
    if (review === null) return;
    const result = await send(review.problem, false);
    if (result === undefined) return;
    if (!result.written) {
      // What changed since the dry run, a team starting say, is the report's to say.
      setReview({ ...review, result });
      return;
    }
    setSaved(true);
    leaving.current = true;
    window.location.assign(`${back}${back.includes('?') ? '&' : '?'}${SAVED_PARAM}=1`);
  };

  const from = data.uses.find(use => use.competitionId === competitionId);
  const title = from === undefined ? competitionId : competitionTitle({ id: from.competitionId, metadata: from.metadata });
  return <>
    <Stack sx={{ flexDirection: 'row', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
      <Box component="nav" aria-label="Útvonal" sx={{ fontSize: '14px', color: MUTED }}>
        {teacher && competitionId === undefined ? <Link href={paths.problems}>Feladataim</Link>
          : <Link href={paths.competitions}>{teacher ? 'Feladatsorok' : 'Versenyek'}</Link>}
        {competitionId !== undefined && <>{' › '}<Link href={back}>{title}</Link></>} › {slug(data.problem.id)}
      </Box>
      {dirty && <Box sx={{ marginLeft: 'auto', fontSize: '13px', color: WARNING }}>● Mentetlen változások</Box>}
    </Stack>
    <Stack sx={{ flexDirection: 'row', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
      <Stack>
        <Typography component="h1" sx={{ fontSize: '24px', fontWeight: 600 }}>{slug(data.problem.id)}</Typography>
        <Typography sx={{ fontSize: '13px', color: MUTED, fontFamily: 'monospace' }}>{data.problem.id}</Typography>
      </Stack>
      <Stack sx={{ flexDirection: 'row', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
        {competitionId !== undefined && <RelaySteps competitionId={competitionId} problemId={data.problem.id}
          onStep={() => {
            // Kept, the draft needs no warning; not kept, leaving warns as any other way out does.
            if (!dirty || keepDraft(data.problem.id, initial, form)) leaving.current = true;
          }}/>}
        {/* Not over an unsaved change, which leaving the page would warn about */}
        {!readOnly(data) && !dirty && data.inCode !== undefined && <DeleteButton title="A kódban lévő változat visszaállítása"
          name={slug(data.problem.id)} label="Visszaállítás a kódból"
          description="Az adatbázisban lévő változat törlődik, és az ezután induló meccsek a kódban lévőt kapják."
          remove={() => deleteProblem(data.problem.id)} after={back}/>}
        {!readOnly(data) && !dirty && data.storedIn !== 'code' && data.inCode === undefined && <DeleteButton title="A feladat törlése" name={slug(data.problem.id)}
          warning={data.uses.length === 0 ? undefined : `Nem törölhető, amíg ezek a ${teacher ? 'feladatsorok' : 'versenyek'} használják: ${
            data.uses.map(describeUse).join('; ')}. Előbb vedd ki a váltójukból.`}
          remove={() => deleteProblem(data.problem.id)} after={back}/>}
      </Stack>
    </Stack>
    <Steps names={STEPS} step={review === null ? 1 : 2}/>
    {review === null
      ? <ProblemStep form={form} setForm={setForm} answerError={answerError} data={data} busy={busy} dirty={dirty}
        back={back} stepping={competitionId !== undefined} opener={opener} broken={broken}
        onPictureLoad={(url, loaded) => { setLoads(current => ({ ...current, [url]: loaded })); }}
        onNext={() => { void toReview(); }}/>
      : <ReviewStep before={data.problem} after={review.problem} result={review.result} brokenImages={brokenImages}
        busy={busy} onBack={() => { setReview(null); }} onSave={() => { void save(); }}/>}
  </>;
}

/// "Előző / Következő feladat" through the relay of the competition the
/// editor was opened from. Nothing shows until the relay has loaded, nor when
/// the problem has left it since.
function RelaySteps(props: { competitionId: string, problemId: string, onStep: () => void }) {
  const getCompetition = useCompetition();
  const paths = useAdminPaths();
  const { data } = useSWR(['team/admin/competitions', props.competitionId],
    ([, id]) => getCompetition(id), { revalidateOnFocus: false });
  const steps = data?.competition.relay === undefined ? undefined
    : relayNeighbours(data.competition.relay.problems.map(({ problemId }) => problemId), props.problemId);
  if (steps === undefined) return null;
  const step = (problemId?: string) => problemId === undefined ? {}
    : { href: paths.problemEdit(problemId, props.competitionId), onClick: props.onStep };
  return (
    <Stack component="nav" aria-label="Lépés a váltó feladatai között"
      sx={{ flexDirection: 'row', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
      <Button variant="outlined" size="small" disabled={steps.previous === undefined} {...step(steps.previous)}>
        ‹ Előző feladat
      </Button>
      <Typography sx={{ fontSize: '14px', color: MUTED }}>{steps.position}. / {steps.count}</Typography>
      <Button variant="outlined" size="small" disabled={steps.next === undefined} {...step(steps.next)}>
        Következő feladat ›
      </Button>
    </Stack>
  );
}

function Uses({ uses }: { uses: ProblemUseDto[] }) {
  const paths = useAdminPaths();
  const { teacher } = useAdminArea();
  return (
    <Card title={`Ezekre a ${teacher ? 'feladatsorokra' : 'versenyekre'} hat ki`}>
      {uses.length === 0 ? <Typography sx={{ fontSize: '14px' }}>Egy váltó sem használja.</Typography>
        : <Box component="ul" sx={{ margin: 0, paddingLeft: '20px', fontSize: '14px' }}>
          {uses.map(use => (
            <li key={`${use.competitionId}-${use.position}`}>
              <Link href={paths.competition(use.competitionId)}>{describeUse(use)}</Link>
            </li>
          ))}
        </Box>}
      <Typography sx={{ fontSize: '12px', color: MUTED }}>
        {teacher ? 'A javítás azokra érvényes, akik ezután kezdik el a feladatsort.'
          : 'A javítás az ezután induló meccsekre érvényes: egy meccs indulásakor kapja meg a feladatait.'}
      </Typography>
    </Card>
  );
}

/// How the code's copy differs from the database's, which is the one served.
function CodeVersion({ served, inCode }: { served: Problem, inCode: Problem }) {
  const changes = problemChanges(inCode, served);
  return (
    <Card title="Ez a feladat a kódban is megvan">
      <Typography sx={{ fontSize: '14px' }}>
        {changes.length === 0
          ? 'A két változat megegyezik. Az adatbázisbeli az érvényes, így a kód későbbi javításai nem jutnak el ide, amíg vissza nem állítod.'
          : 'A két változat eltér, és az adatbázisbeli az érvényes. Vezesd át a kódba, vagy állítsd vissza a kódban lévőt.'}
      </Typography>
      {changes.length > 0 && <Changes changes={changes} before="A kódban" after="Az adatbázisban"/>}
    </Card>
  );
}

function ProblemStep(props: {
  form: ProblemForm, setForm: (change: (current: ProblemForm) => ProblemForm) => void, answerError?: string,
  data: AdminProblemDto, busy: boolean, dirty: boolean, back: string, stepping: boolean, opener?: ProblemUseDto, broken: (url: string) => boolean,
  onPictureLoad: (url: string, loaded: boolean) => void, onNext: () => void,
}) {
  const { form, data } = props;
  const locked = readOnly(data);
  // An upload under way would put its URL in the form after the review took it.
  const { uploader, uploading } = useImageUpload();
  const updateContent = (language: Language, change: Partial<ContentForm>) => {
    props.setForm(current => ({
      ...current, content: { ...current.content, [language]: { ...current.content[language], ...change } },
    }));
  };

  return (
    <Stack component="form" sx={{ gap: '20px' }} noValidate
      onSubmit={(event) => { event.preventDefault(); if (props.dirty && !uploading) props.onNext(); }}>
      {(locked || data.storedIn === 'code') && <Typography role="note" sx={{ fontSize: '14px', backgroundColor: '#fff', border: `1px solid ${BORDER}`,
        borderRadius: '8px', padding: '16px 24px' }}>
        {locked
          ? 'A szervezők feladata: itt nem szerkeszthető. A váltódba a „Meglévő feladat” gombbal kerül, a saját '
            + 'másolatodként, amelyet aztán szerkeszthetsz.'
          : 'Kódban tárolt feladat. A javítás ennek a szervernek az adatbázisába kerül, és itt a kódban lévő helyett az lesz '
            + 'érvényes. Vezesd át a kódba is.'}
      </Typography>}
      {data.inCode !== undefined && <CodeVersion served={data.problem} inCode={data.inCode}/>}
      <Uses uses={data.uses}/>
      <Card title="Válasz">
        <TextField id={ANSWER_ID} label="Válasz" value={form.answer} disabled={locked} sx={{ maxWidth: '240px' }}
          error={props.answerError !== undefined}
          helperText={props.answerError ?? (data.startedTeams > 0 && !locked
            ? `${ANSWER_HINT} ${data.startedTeams} résztvevő már indult a régi válasszal.` : ANSWER_HINT)}
          onChange={(event) => { const answer = event.target.value; props.setForm(current => ({ ...current, answer })); }}/>
      </Card>
      <ProblemContentCards content={form.content} onChange={updateContent} disabled={locked}
        serial={props.opener?.position ?? 1} points={props.opener?.points ?? 0} broken={props.broken}
        onPictureLoad={props.onPictureLoad} uploader={uploader}/>
      <Stack sx={{ flexDirection: 'row', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <Button variant="outlined" href={props.back}>Mégse</Button>
        {!locked && <Stack sx={{ flexDirection: 'row', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          {!props.dirty && <Typography sx={{ fontSize: '13px', color: MUTED }}>Még nincs mit menteni.</Typography>}
          <Button variant="contained" type="submit" disabled={props.busy || uploading || !props.dirty}>Tovább: ellenőrzés</Button>
        </Stack>}
      </Stack>
      {!locked && <Typography sx={{ fontSize: '12px', color: MUTED }}>
        Semmi nem kerül az adatbázisba a mentésig. A félkész változtatás csak ezen az oldalon
        {props.stepping && ', és az előző vagy következő feladatra lépve'} marad meg.
      </Typography>}
    </Stack>
  );
}

function ReviewStep(props: {
  before: Problem, after: Problem, result: ProblemWriteResultDto, brokenImages: string[], busy: boolean,
  onBack: () => void, onSave: () => void,
}) {
  const { errors, warnings } = props.result;
  const { teacher } = useAdminArea();
  const changes = problemChanges(props.before, props.after, teacher);
  return (
    <Stack sx={{ gap: '18px' }}>
      <ReviewMessages errors={errors} warnings={[...warnings, ...props.brokenImages]}/>
      <Card title="Változások">
        <Changes changes={changes} before="Eddig" after="Ezután"/>
      </Card>
      <Uses uses={props.result.uses}/>
      <Stack sx={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: '12px',
        flexWrap: 'wrap' }}>
        <Button variant="outlined" onClick={props.onBack}>Vissza: feladat</Button>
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

/// Each changed field's two versions side by side, headed `before` and `after`.
function Changes(props: { changes: ProblemChange[], before: string, after: string }) {
  return (
    <Box component="dl" sx={{ margin: 0 }}>
      {props.changes.map(({ name, before, after, text }) => {
        // A text added or taken away whole is plain: there is nothing to compare it with.
        const diff = text && before !== '' && after !== '' ? wordDiff(before, after) : undefined;
        return <Stack key={name} sx={{ gap: '6px', padding: '8px 0', fontSize: '14px', borderBottom: `1px solid ${BORDER}`,
          '&:last-child': { borderBottom: 0 } }}>
          <Box component="dt" sx={{ color: MUTED, fontSize: '13px' }}>{name}</Box>
          <Box component="dd" sx={{ margin: 0, display: 'grid', gap: '12px',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' } }}>
            <Box sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}><Box component="span" sx={{ color: MUTED }}>{props.before}: </Box>
              {before === '' ? '(nincs)' : diff === undefined ? before : <DiffSide parts={diff} side="removed"/>}</Box>
            <Box sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}><Box component="span" sx={{ color: MUTED }}>{props.after}: </Box>
              {after === '' ? '(nincs)' : diff === undefined ? after : <DiffSide parts={diff} side="added"/>}</Box>
          </Box>
        </Stack>;
      })}
    </Box>
  );
}

const DIFF_STYLE = {
  removed: { component: 'del', color: DANGER, backgroundColor: '#fde7e7' },
  added: { component: 'ins', color: '#1b5e20', backgroundColor: '#e8f5e9' },
} as const;

/// One side of a word diff: the words in common, and those only on this side
/// coloured, red where removed and green where added.
function DiffSide({ parts, side }: { parts: DiffPart[], side: 'removed' | 'added' }) {
  const { component, ...colours } = DIFF_STYLE[side];
  return parts.filter(part => part.kind !== (side === 'removed' ? 'added' : 'removed')).map((part, index) =>
    part.kind === 'same' ? <span key={index}>{part.text}</span>
      : <Box key={index} component={component} sx={{ ...colours, textDecoration: 'none', borderRadius: '2px' }}>{part.text}</Box>);
}
