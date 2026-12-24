import { Box, Button, TextField, Typography } from '@mui/material';
import { Stack } from '@mui/system';
import { type ClipboardEvent, type DragEvent, useRef, useState } from 'react';
import type { Language, Problem } from 'schemas';
import { LANGUAGES, localizeProblem } from 'schemas';
import { useAdminArea } from './admin-area';
import { BORDER, MUTED } from './adminStyles';
import { Card } from './EditPageParts';
import { ExerciseTask } from './ExerciseTask';
import { type ContentForm, FIELD_NAMES, LANGUAGE_NAMES, hasContent } from './problem-form';
import type { ImageUploader } from '../hooks/user-hooks';
import { useErrorMessage } from '../utils/error-message';

// A problem's text and image in each language, its LaTeX beside what a team
// sees: the problem editor's, and the relay editor's for a problem it creates.
// With `uploader`, an image can be uploaded instead of its URL typed: by the
// button, dropped on the card, or pasted into it (#825). A teacher only uploads:
// their problems are Hungarian alone, so nothing names the language either, and
// they have no address of an image on `IMAGE_HOSTS` to type.

interface ContentCardsProps {
  content: Record<Language, ContentForm>, onChange: (language: Language, change: Partial<ContentForm>) => void,
  disabled?: boolean, serial: number, points: number, broken: (url: string) => boolean,
  onPictureLoad: (url: string, loaded: boolean) => void, uploader?: ImageUploader,
}

export function ProblemContentCards(props: ContentCardsProps) {
  const { content } = props;
  // A language without content shows another one's, as for a team.
  const draft: Problem = {
    id: '', answer: 0,
    content: Object.fromEntries(LANGUAGES.filter(each => hasContent(content[each]))
      .map(each => [each, { ...content[each], imageUrl: content[each].imageUrl.trim() || undefined }])),
  };
  const uploader = props.disabled === true ? undefined : props.uploader;
  // A teacher's competitions are Hungarian alone (`teacherCompetitionErrors`).
  const { teacher } = useAdminArea();
  return <>
    {(teacher ? ['hu' as const] : LANGUAGES).map(language =>
      <LanguageCard key={language} {...props} language={language} draft={draft} uploader={uploader}/>)}
  </>;
}

function LanguageCard(props: ContentCardsProps & { language: Language, draft: Problem }) {
  const { content, language, draft, uploader } = props;
  const { teacher } = useAdminArea();
  const { problemText, imageUrl } = content[language];
  const broken = props.broken(imageUrl.trim());
  const name = LANGUAGE_NAMES[language];
  /** What a label ends in, to name its language. */
  const inLanguage = teacher ? '' : `, ${name}`;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();

  // The URL goes into this language and every other one that has a text but
  // no image of its own, or this one's. A language without a text takes none:
  // its content would be refused as empty (`validateProblem`). Nothing is saved.
  const upload = async (file: File) => {
    if (uploader === undefined || busy) return;
    const targets = LANGUAGES.filter((each) => {
      if (each === language) return true;
      const url = content[each].imageUrl.trim();
      return content[each].problemText.trim() !== '' && (url === '' || url === imageUrl.trim());
    });
    setBusy(true);
    setError(undefined);
    try {
      const url = await uploader.upload(file);
      for (const target of targets) props.onChange(target, { imageUrl: url });
    } catch (e: unknown) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };

  // From every language: a team is shown another one's image where its own has none (`localizeProblem`).
  const removeImage = () => {
    setError(undefined);
    for (const each of LANGUAGES) if (content[each].imageUrl !== '') props.onChange(each, { imageUrl: '' });
  };

  // A dropped image, or one pasted rather than text, is uploaded.
  const takeImage = (event: DragEvent | ClipboardEvent, files: FileList) => {
    const file = [...files].find(each => each.type.startsWith('image/'));
    if (file === undefined) return;
    event.preventDefault();
    void upload(file);
  };
  const dropAndPaste = uploader === undefined ? {} : {
    onDragOver: (event: DragEvent) => { if ([...event.dataTransfer.types].includes('Files')) event.preventDefault(); },
    onDrop: (event: DragEvent) => { takeImage(event, event.dataTransfer.files); },
    onPaste: (event: ClipboardEvent) => { takeImage(event, event.clipboardData.files); },
  };

  return (
    <Card title={teacher ? 'A feladat szövege' : name[0].toUpperCase() + name.slice(1)}>
      <Box sx={{ display: 'grid', gap: '24px', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' } }}
        {...dropAndPaste}>
        <Stack sx={{ gap: '16px' }}>
          <TextField multiline minRows={6} label={`${FIELD_NAMES.problemText}${inLanguage}`} value={problemText}
            disabled={props.disabled} slotProps={{ htmlInput: { style: { fontFamily: 'monospace' } } }}
            helperText={teacher || hasContent(content[language]) ? ' ' : 'Üresen ezen a nyelven a másik nyelv szövege látszik.'}
            onChange={(event) => { props.onChange(language, { problemText: event.target.value }); }}/>
          {!teacher && <TextField label={`${FIELD_NAMES.imageUrl}, ${name} (nem kötelező)`} value={imageUrl} disabled={props.disabled}
            placeholder="https://durerinfo.hu/…" slotProps={{ inputLabel: { shrink: true } }}
            error={broken} helperText={broken ? 'A kép nem töltődik be a böngészőben.' : ' '}
            onChange={(event) => { props.onChange(language, { imageUrl: event.target.value }); }}/>}
          {teacher && broken && <Typography role="alert" sx={{ fontSize: '13px' }} color="error">
            A kép nem töltődik be a böngészőben.
          </Typography>}
          {uploader !== undefined && <UploadControls language={language} busy={busy} error={error}
            onFile={(file) => { void upload(file); }}/>}
          {teacher && props.disabled !== true && imageUrl.trim() !== '' && <Button size="small" color="error"
            sx={{ alignSelf: 'flex-start' }} disabled={busy} onClick={removeImage}>Kép eltávolítása</Button>}
        </Stack>
        <Stack aria-label={`Így látja a résztvevő${inLanguage}`} role="region" sx={{ border: `1px solid ${BORDER}`,
          borderRadius: '10px', padding: '22px', gap: '12px', minWidth: 0 }}>
          <Typography sx={{ fontSize: '13px', color: MUTED }}>Így látja a résztvevő</Typography>
          {Object.keys(draft.content).length === 0 ? <Typography sx={{ fontSize: '14px' }}>Nincs szövege.</Typography>
            : <Preview problem={draft} language={language} serial={props.serial} points={props.points}
              onPictureLoad={props.onPictureLoad}/>}
        </Stack>
      </Box>
    </Card>
  );
}

const ACCEPTED = 'image/png,image/jpeg,image/webp,image/svg+xml';

function UploadControls(props: { language: Language, busy: boolean, error: unknown, onFile: (file: File) => void }) {
  const errorMessage = useErrorMessage();
  const { teacher } = useAdminArea();
  const input = useRef<HTMLInputElement>(null);
  return (
    <Stack sx={{ gap: '4px' }}>
      <Button variant="outlined" size="small" sx={{ alignSelf: 'flex-start' }} disabled={props.busy}
        onClick={() => { input.current?.click(); }}>
        {props.busy ? 'Feltöltés…' : teacher ? 'Kép feltöltése' : `Kép feltöltése, ${LANGUAGE_NAMES[props.language]}`}
      </Button>
      <input ref={input} type="file" accept={ACCEPTED} hidden data-testid={`image-file-${props.language}`}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file !== undefined) props.onFile(file);
        }}/>
      <Typography sx={{ fontSize: '12px', color: MUTED }}>
        PNG, JPEG, WebP vagy SVG. Ide is húzhatod, vagy beillesztheted (Ctrl+V). {teacher
          ? 'A feladatba a mentéssel kerül be.'
          : 'A címe a többi, kép nélküli nyelvhez is bekerül, a mentésig csak az űrlapba.'}
      </Typography>
      {props.error !== undefined && <Typography role="alert" sx={{ fontSize: '13px' }} color="error">
        {errorMessage(props.error)}
      </Typography>}
    </Stack>
  );
}

function Preview(props: {
  problem: Problem, language: Language, serial: number, points: number, onPictureLoad: (url: string, loaded: boolean) => void,
}) {
  const { problemText, imageUrl } = localizeProblem(props.problem, props.language);
  return (
    <ExerciseTask task={problemText} serial={props.serial} availablePoints={props.points} pictureUrl={imageUrl ?? null}
      language={props.language}
      onPictureLoad={(loaded) => { if (imageUrl !== undefined) props.onPictureLoad(imageUrl, loaded); }}/>
  );
}

/** The warnings for images that failed to load in the preview, one per language,
 *  which a teacher's do not name. */
export function brokenImageWarnings(content: Record<Language, ContentForm>, broken: (url: string) => boolean,
  teacher: boolean, where = ''): string[] {
  return LANGUAGES.flatMap((language) => {
    const url = content[language].imageUrl.trim();
    return broken(url) ? [`${where}A kép nem töltődik be a böngészőben${teacher ? '.' : ` (${LANGUAGE_NAMES[language]}): ${url}`}`] : [];
  });
}
