import { Box, Button, Link, TextField, Typography } from '@mui/material';
import { Stack } from '@mui/system';
import { useSnackbar } from 'notistack';
import { useRef, useState } from 'react';
import type { Language } from 'schemas';
import { randomIdPart } from 'schemas';
import { useTeacherRepo } from '../client-repo-context';
import { useAdminPaths } from '../components/admin-area';
import { DANGER, MUTED } from '../components/adminStyles';
import { SAVED_PARAM } from '../components/CompetitionTable';
import { Card, ReviewMessages, useLeaveWarning } from '../components/EditPageParts';
import { ProblemContentCards, brokenImageWarnings } from '../components/ProblemContentCards';
import { ProblemNameField } from '../components/ProblemNameField';
import { ANSWER_HINT, type ContentForm, problemFromForm } from '../components/problem-form';
import { type CreatedProblemForm, newEntry, slugOfName } from '../components/relay-form';
import type { ProblemWriteResultDto } from '../dto/TeamStateDto';
import { useImageUpload } from '../hooks/user-hooks';
import { useErrorMessage } from '../utils/error-message';

// A teacher's new problem in no set yet (#573), /tanar/problem/new, from the
// Feladataim tab. One step, unlike the editors' two: nothing uses the problem,
// so there is no change to review. What the server warns about is shown first,
// and a second press of the button saves in spite of it.

/** The points the preview shows, a new relay entry's: a problem has none of its own. */
const PREVIEW_POINTS = '3';

/** How long a save waits for the preview's image, before it counts as one that does not load. */
const PICTURE_WAIT_MS = 5000;

export function NewProblemPage() {
  const repo = useTeacherRepo();
  const errorMessage = useErrorMessage();
  const { enqueueSnackbar } = useSnackbar();
  const paths = useAdminPaths();
  const [random] = useState(randomIdPart);
  const [initial] = useState(() => newEntry(PREVIEW_POINTS, random).created as CreatedProblemForm);
  const [form, setForm] = useState(initial);
  // Whether Mentés has been pressed: from then on an empty field is an error too.
  const [attempted, setAttempted] = useState(false);
  const [report, setReport] = useState<ProblemWriteResultDto | null>(null);
  // While a save runs the fields are locked: what is typed then would be in neither the check nor the save.
  const [busy, setBusy] = useState(false);
  // Whether each image URL loaded in the preview; the ref is for a save under
  // way, which reads what has loaded since its press.
  const [loads, setLoads] = useState<Record<string, boolean>>({});
  const latestLoads = useRef(loads);
  const pictureSettled = useRef<(() => void) | undefined>(undefined);
  const { uploader, uploading } = useImageUpload();
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const leaving = useLeaveWarning(dirty);

  const { answer, content } = form.problem;
  const slug = slugOfName(form.slug);
  const read = problemFromForm(form.problem, { id: `${random}--${slug}`, answer: 0, content: {} });
  const textless = content.hu.problemText.trim() === '';
  const answerError = 'answerError' in read && (attempted || answer.trim() !== '') ? read.answerError : undefined;
  const brokenImages = brokenImageWarnings(content, url => url !== '' && loads[url] === false, true);
  const blocked = 'answerError' in read || slug === '' || textless;
  // What the last press was told, still true of the form: a change clears it.
  const warned = report !== null && report.errors.length === 0;

  const change = (update: (current: CreatedProblemForm) => CreatedProblemForm) => {
    setReport(null);
    setForm(update);
  };
  const updateContent = (language: Language, update: Partial<ContentForm>) => {
    change(current => ({ ...current, problem: { ...current.problem, content: {
      ...current.problem.content, [language]: { ...current.problem.content[language], ...update },
    } } }));
  };

  const onPictureLoad = (url: string, loaded: boolean) => {
    latestLoads.current = { ...latestLoads.current, [url]: loaded };
    setLoads(latestLoads.current);
    pictureSettled.current?.();
  };
  /// Whether the preview shows the image at `url`, once it has loaded or failed to.
  const pictureLoads = async (url: string) => {
    if (url === '') return true;
    if (!(url in latestLoads.current)) {
      await new Promise<void>((resolve) => {
        const timer = setTimeout(() => { onPictureLoad(url, false); }, PICTURE_WAIT_MS);
        pictureSettled.current = () => { clearTimeout(timer); resolve(); };
      });
      pictureSettled.current = undefined;
    }
    return latestLoads.current[url];
  };

  const save = async () => {
    setAttempted(true);
    if ('answerError' in read || blocked) return;
    setBusy(true);
    try {
      if (!warned) {
        const checked = await repo.createProblem(read.problem, { dryRun: true });
        if (checked.errors.length > 0 || checked.warnings.length > 0
          || !await pictureLoads(content.hu.imageUrl.trim())) {
          setReport(checked);
          setBusy(false);
          return;
        }
      }
      const result = await repo.createProblem(read.problem, { dryRun: false });
      if (!result.written) {
        setReport(result);
        setBusy(false);
        return;
      }
      // Still busy: the page is being left.
      leaving.current = true;
      window.location.assign(`${paths.problems}&${SAVED_PARAM}=1`);
    } catch (e: unknown) {
      enqueueSnackbar(errorMessage(e), { variant: 'error' });
      setBusy(false);
    }
  };

  return (
    <Stack component="form" noValidate sx={{ padding: '10px', gap: '20px' }} data-testid="newProblemPage"
      onSubmit={(event) => { event.preventDefault(); if (!busy && !uploading) void save(); }}>
      <Box component="nav" aria-label="Útvonal" sx={{ fontSize: '14px', color: MUTED }}>
        <Link href={paths.problems}>Feladataim</Link> › Új feladat
      </Box>
      <Typography component="h1" sx={{ fontSize: '24px', fontWeight: 600 }}>Új feladat</Typography>
      <Card title="Név és válasz">
        <Stack sx={{ flexDirection: 'row', gap: '16px', flexWrap: 'wrap' }}>
          <ProblemNameField value={form.slug} error={attempted && slug === ''} disabled={busy}
            onChange={(name) => { change(current => ({ ...current, slug: name })); }}/>
          <TextField label="Válasz" value={answer} sx={{ width: '200px' }} error={answerError !== undefined} disabled={busy}
            helperText={answerError ?? ANSWER_HINT}
            onChange={(event) => {
              const typed = event.target.value;
              change(current => ({ ...current, problem: { ...current.problem, answer: typed } }));
            }}/>
        </Stack>
      </Card>
      <ProblemContentCards content={content} onChange={updateContent} serial={1} points={Number(PREVIEW_POINTS)}
        broken={url => url !== '' && loads[url] === false} uploader={uploader} disabled={busy}
        onPictureLoad={onPictureLoad}/>
      {report !== null && <ReviewMessages errors={report.errors} warnings={[...report.warnings, ...brokenImages]}/>}
      <Stack sx={{ flexDirection: 'row', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <Button variant="outlined" href={paths.problems}>Mégse</Button>
        <Stack sx={{ flexDirection: 'row', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          {attempted && blocked && <Typography role="alert" sx={{ fontSize: '13px', color: DANGER }}>
            {textless ? 'Írd meg a feladat szövegét.' : 'Előbb javítsd a pirossal jelölt mezőket.'}
          </Typography>}
          <Button variant="contained" type="submit" disabled={busy || uploading}>{warned ? 'Mentés így is' : 'Mentés'}</Button>
        </Stack>
      </Stack>
    </Stack>
  );
}
