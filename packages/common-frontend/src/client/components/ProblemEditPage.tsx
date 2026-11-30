import { Box, Button, Link, TextField, Typography } from '@mui/material';
import { Stack } from '@mui/system';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import useSWR from 'swr';
import type { Language, Problem } from 'schemas';
import type { AdminProblemDto, ProblemUseDto, ProblemWriteResultDto } from '../dto/TeamStateDto';
import { useProblem, useSaveProblem } from '../hooks/user-hooks';
import { useErrorMessage } from '../utils/error-message';
import { BORDER, DANGER, MUTED } from './adminStyles';
import { SAVED_PARAM, competitionPath, competitionTitle, slug } from './CompetitionTable';
import { Card, ReviewMessages, Steps, WARNING, useLeaveWarning } from './EditPageParts';
import { type DiffPart, wordDiff } from '../utils/word-diff';
import { Loading } from './Loading';
import { ProblemContentCards, brokenImageWarnings } from './ProblemContentCards';
import { type ContentForm, type ProblemForm, problemChanges, problemForm, problemFromForm } from './problem-form';

// A problem's edit page: each language's LaTeX beside what a team sees, then
// the server's review, then Save. Opened from a competition's page, it goes
// back there and previews the problem at its place in that relay; otherwise
// at its first use. A problem held in code is shown read-only.

const STEPS = ['Feladat', 'Ellenőrzés és mentés'];
const ANSWER_ID = 'problem-answer';
const COMPETITIONS_TAB = '/admin?tab=competitions';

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

function describeUse(use: ProblemUseDto): string {
  return `${competitionTitle({ id: use.competitionId, metadata: use.metadata })} · ${use.position}. feladat · ${use.points} pont`;
}

function ProblemEditor({ data, competitionId }: { data: AdminProblemDto, competitionId?: string }) {
  const errorMessage = useErrorMessage();
  const saveProblem = useSaveProblem();
  const { enqueueSnackbar } = useSnackbar();
  const [initial] = useState(() => problemForm(data.problem));
  const [form, setForm] = useState(initial);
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
  const back = competitionId === undefined ? COMPETITIONS_TAB : competitionPath(competitionId);
  const opener = data.uses.find(use => use.competitionId === competitionId) ?? data.uses[0];
  const broken = (url: string) => url !== '' && loads[url] === false;
  const brokenImages = brokenImageWarnings(form.content, broken);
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
        <Link href={COMPETITIONS_TAB}>Versenyek</Link>
        {competitionId !== undefined && <>{' › '}<Link href={back}>{title}</Link></>} › {slug(data.problem.id)}
      </Box>
      {dirty && <Box sx={{ marginLeft: 'auto', fontSize: '13px', color: WARNING }}>● Mentetlen változások</Box>}
    </Stack>
    <Stack>
      <Typography component="h1" sx={{ fontSize: '24px', fontWeight: 600 }}>{slug(data.problem.id)}</Typography>
      <Typography sx={{ fontSize: '13px', color: MUTED, fontFamily: 'monospace' }}>{data.problem.id}</Typography>
    </Stack>
    <Steps names={STEPS} step={review === null ? 1 : 2}/>
    {review === null
      ? <ProblemStep form={form} setForm={setForm} answerError={answerError} data={data} busy={busy} dirty={dirty}
        back={back} opener={opener} broken={broken}
        onPictureLoad={(url, loaded) => { setLoads(current => ({ ...current, [url]: loaded })); }}
        onNext={() => { void toReview(); }}/>
      : <ReviewStep before={data.problem} after={review.problem} result={review.result} brokenImages={brokenImages}
        busy={busy} onBack={() => { setReview(null); }} onSave={() => { void save(); }}/>}
  </>;
}

function Uses({ uses }: { uses: ProblemUseDto[] }) {
  return (
    <Card title="Ezekre a versenyekre hat ki">
      {uses.length === 0 ? <Typography sx={{ fontSize: '14px' }}>Egy váltó sem használja.</Typography>
        : <Box component="ul" sx={{ margin: 0, paddingLeft: '20px', fontSize: '14px' }}>
          {uses.map(use => (
            <li key={`${use.competitionId}-${use.position}`}>
              <Link href={competitionPath(use.competitionId)}>{describeUse(use)}</Link>
            </li>
          ))}
        </Box>}
      <Typography sx={{ fontSize: '12px', color: MUTED }}>
        A javítás az ezután induló meccsekre érvényes: egy meccs indulásakor kapja meg a feladatait.
      </Typography>
    </Card>
  );
}

function ProblemStep(props: {
  form: ProblemForm, setForm: (change: (current: ProblemForm) => ProblemForm) => void, answerError?: string,
  data: AdminProblemDto, busy: boolean, dirty: boolean, back: string, opener?: ProblemUseDto, broken: (url: string) => boolean,
  onPictureLoad: (url: string, loaded: boolean) => void, onNext: () => void,
}) {
  const { form, data } = props;
  const inCode = data.storedIn === 'code';
  const updateContent = (language: Language, change: Partial<ContentForm>) => {
    props.setForm(current => ({
      ...current, content: { ...current.content, [language]: { ...current.content[language], ...change } },
    }));
  };

  return (
    <Stack component="form" sx={{ gap: '20px' }} noValidate
      onSubmit={(event) => { event.preventDefault(); if (props.dirty) props.onNext(); }}>
      {inCode && <Typography role="note" sx={{ fontSize: '14px', backgroundColor: '#fff', border: `1px solid ${BORDER}`,
        borderRadius: '8px', padding: '16px 24px' }}>
        A kódban tárolt feladat csak telepítéssel változik: itt nem szerkeszthető.
      </Typography>}
      <Uses uses={data.uses}/>
      <Card title="Válasz">
        <TextField id={ANSWER_ID} label="Válasz" value={form.answer} disabled={inCode} sx={{ maxWidth: '240px' }}
          error={props.answerError !== undefined}
          helperText={props.answerError ?? (data.startedTeams > 0 && !inCode
            ? `Egész szám. ${data.startedTeams} csapat már indult a régi válasszal.` : 'Egész szám.')}
          onChange={(event) => { const answer = event.target.value; props.setForm(current => ({ ...current, answer })); }}/>
      </Card>
      <ProblemContentCards content={form.content} onChange={updateContent} disabled={inCode}
        serial={props.opener?.position ?? 1} points={props.opener?.points ?? 0} broken={props.broken}
        onPictureLoad={props.onPictureLoad}/>
      <Stack sx={{ flexDirection: 'row', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <Button variant="outlined" href={props.back}>Mégse</Button>
        {!inCode && <Stack sx={{ flexDirection: 'row', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          {!props.dirty && <Typography sx={{ fontSize: '13px', color: MUTED }}>Még nincs mit menteni.</Typography>}
          <Button variant="contained" type="submit" disabled={props.busy || !props.dirty}>Tovább: ellenőrzés</Button>
        </Stack>}
      </Stack>
      {!inCode && <Typography sx={{ fontSize: '12px', color: MUTED }}>
        Semmi nem kerül az adatbázisba a mentésig. A félkész változtatás csak ezen az oldalon marad meg.
      </Typography>}
    </Stack>
  );
}

function ReviewStep(props: {
  before: Problem, after: Problem, result: ProblemWriteResultDto, brokenImages: string[], busy: boolean,
  onBack: () => void, onSave: () => void,
}) {
  const { errors, warnings } = props.result;
  const changes = problemChanges(props.before, props.after);
  return (
    <Stack sx={{ gap: '18px' }}>
      <ReviewMessages errors={errors} warnings={[...warnings, ...props.brokenImages]}/>
      <Card title="Változások">
        <Box component="dl" sx={{ margin: 0 }}>
          {changes.map(({ name, before, after, text }) => {
            // A text added or taken away whole is plain: there is nothing to compare it with.
            const diff = text && before !== '' && after !== '' ? wordDiff(before, after) : undefined;
            return <Stack key={name} sx={{ gap: '6px', padding: '8px 0', fontSize: '14px', borderBottom: `1px solid ${BORDER}`,
              '&:last-child': { borderBottom: 0 } }}>
              <Box component="dt" sx={{ color: MUTED, fontSize: '13px' }}>{name}</Box>
              <Box component="dd" sx={{ margin: 0, display: 'grid', gap: '12px',
                gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' } }}>
                <Box sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}><Box component="span" sx={{ color: MUTED }}>Eddig: </Box>
                  {before === '' ? '(nincs)' : diff === undefined ? before : <DiffSide parts={diff} side="removed"/>}</Box>
                <Box sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}><Box component="span" sx={{ color: MUTED }}>Ezután: </Box>
                  {after === '' ? '(nincs)' : diff === undefined ? after : <DiffSide parts={diff} side="added"/>}</Box>
              </Box>
            </Stack>;
          })}
        </Box>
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
