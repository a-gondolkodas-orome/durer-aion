import { Box, Button, Checkbox, FormControlLabel, TextField, Typography } from '@mui/material';
import { Stack } from '@mui/system';
import { type ClipboardEvent, type DragEvent, useEffect, useRef, useState } from 'react';
import type { Language, Problem } from 'schemas';
import { LANGUAGES, localizeProblem } from 'schemas';
import { BORDER, MUTED } from './adminStyles';
import { Card } from './EditPageParts';
import { ExerciseTask } from './ExerciseTask';
import { type ContentForm, FIELD_NAMES, LANGUAGE_NAMES, hasContent } from './problem-form';
import type { ImageUploader } from '../hooks/user-hooks';
import { I18nError } from '../utils/i18n-error';
import { useErrorMessage } from '../utils/error-message';

// A problem's text and image in each language, its LaTeX beside what a team
// sees: the problem editor's, and the relay editor's for a problem it creates.
// With `uploader`, an image can be uploaded instead of its URL typed: by the
// button, dropped on the card, or pasted into it (#825).

export function ProblemContentCards(props: {
  content: Record<Language, ContentForm>, onChange: (language: Language, change: Partial<ContentForm>) => void,
  disabled?: boolean, serial: number, points: number, broken: (url: string) => boolean,
  onPictureLoad: (url: string, loaded: boolean) => void, uploader?: ImageUploader,
  /** Told whether any language's upload is under way, so the form can wait for its URL. */
  onUploadingChange?: (uploading: boolean) => void,
}) {
  const { content } = props;
  const uploads = useImageUploads(props);
  // A language without content shows another one's, as for a team.
  const draft: Problem = {
    id: '', answer: 0,
    content: Object.fromEntries(LANGUAGES.filter(each => hasContent(content[each]))
      .map(each => [each, { ...content[each], imageUrl: content[each].imageUrl.trim() || undefined }])),
  };
  return <>
    {LANGUAGES.map((language) => {
      const { problemText, imageUrl } = content[language];
      const broken = props.broken(imageUrl.trim());
      const name = LANGUAGE_NAMES[language];
      return (
        <Card key={language} title={name[0].toUpperCase() + name.slice(1)}>
          <Box sx={{ display: 'grid', gap: '24px', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' } }}
            {...uploads.dropAndPaste(language)}>
            <Stack sx={{ gap: '16px' }}>
              <TextField multiline minRows={6} label={`${FIELD_NAMES.problemText}, ${name}`} value={problemText}
                disabled={props.disabled} slotProps={{ htmlInput: { style: { fontFamily: 'monospace' } } }}
                helperText={hasContent(content[language]) ? ' ' : 'Üresen ezen a nyelven a másik nyelv szövege látszik.'}
                onChange={(event) => { props.onChange(language, { problemText: event.target.value }); }}/>
              <TextField label={`${FIELD_NAMES.imageUrl}, ${name} (nem kötelező)`} value={imageUrl} disabled={props.disabled}
                placeholder="https://durerinfo.hu/…" slotProps={{ inputLabel: { shrink: true } }}
                error={broken} helperText={broken ? 'A kép nem töltődik be a böngészőben.' : ' '}
                onChange={(event) => { props.onChange(language, { imageUrl: event.target.value }); }}/>
              {uploads.enabled && <UploadControls language={language} uploads={uploads}/>}
            </Stack>
            <Stack aria-label={`Így látja a csapat, ${name}`} role="region" sx={{ border: `1px solid ${BORDER}`,
              borderRadius: '10px', padding: '22px', gap: '12px', minWidth: 0 }}>
              <Typography sx={{ fontSize: '13px', color: MUTED }}>Így látja a csapat</Typography>
              {Object.keys(draft.content).length === 0 ? <Typography sx={{ fontSize: '14px' }}>Nincs szövege.</Typography>
                : <Preview problem={draft} language={language} serial={props.serial} points={props.points}
                  onPictureLoad={props.onPictureLoad}/>}
            </Stack>
          </Box>
        </Card>
      );
    })}
  </>;
}

const ACCEPTED = 'image/png,image/jpeg,image/webp,image/svg+xml';

type Uploads = ReturnType<typeof useImageUploads>;

/** The upload state of every language's card, and what uploading does: the
 *  URL goes into the form, for the card's language and, ticked, for every
 *  other language that has a text but no image of its own. Nothing is saved. */
function useImageUploads(props: {
  content: Record<Language, ContentForm>, onChange: (language: Language, change: Partial<ContentForm>) => void,
  disabled?: boolean, uploader?: ImageUploader, onUploadingChange?: (uploading: boolean) => void,
}) {
  const [busy, setBusy] = useState<Partial<Record<Language, boolean>>>({});
  const uploading = Object.values(busy).some(Boolean);
  const { onUploadingChange } = props;
  useEffect(() => { onUploadingChange?.(uploading); }, [uploading, onUploadingChange]);
  const [errors, setErrors] = useState<Partial<Record<Language, unknown>>>({});
  const [everyLanguage, setEveryLanguage] = useState<Partial<Record<Language, boolean>>>({});
  const enabled = props.uploader !== undefined && props.disabled !== true;

  // A language without a text takes no image: its content would be refused
  // as empty (`validateProblem`). One with an image of its own keeps it, and
  // is changed in its own card; the same image as this card's is shared.
  const others = (language: Language) => LANGUAGES.filter(each => {
    if (each === language || props.content[each].problemText.trim() === '') return false;
    const url = props.content[each].imageUrl.trim();
    return url === '' || url === props.content[language].imageUrl.trim();
  });
  const isEveryLanguage = (language: Language) => everyLanguage[language] ?? true;

  const upload = async (language: Language, file: File) => {
    const { uploader } = props;
    if (uploader === undefined || busy[language] === true) return;
    if (file.size > uploader.maxBytes) {
      setErrors(current => ({ ...current, [language]: new I18nError('error.imageTooLarge') }));
      return;
    }
    const targets = isEveryLanguage(language) ? [language, ...others(language)] : [language];
    setBusy(current => ({ ...current, [language]: true }));
    setErrors(current => ({ ...current, [language]: undefined }));
    try {
      const url = await uploader.upload(file);
      for (const target of targets) props.onChange(target, { imageUrl: url });
    } catch (e: unknown) {
      setErrors(current => ({ ...current, [language]: e }));
    } finally {
      setBusy(current => ({ ...current, [language]: false }));
    }
  };

  const imageOf = (files: FileList | undefined) => [...files ?? []].find(file => file.type.startsWith('image/'));

  return {
    enabled,
    upload,
    busy: (language: Language) => busy[language] === true,
    error: (language: Language) => errors[language],
    hasOthers: (language: Language) => others(language).length > 0,
    isEveryLanguage,
    setEveryLanguage: (language: Language, value: boolean) => {
      setEveryLanguage(current => ({ ...current, [language]: value }));
    },
    /** A dropped image, or one pasted rather than text, is uploaded. */
    dropAndPaste: (language: Language) => !enabled ? {} : {
      onDragOver: (event: DragEvent) => {
        if ([...event.dataTransfer.types].includes('Files')) event.preventDefault();
      },
      onDrop: (event: DragEvent) => {
        const file = imageOf(event.dataTransfer.files);
        if (file === undefined) return;
        event.preventDefault();
        void upload(language, file);
      },
      onPaste: (event: ClipboardEvent) => {
        const file = imageOf(event.clipboardData.files);
        if (file === undefined) return;
        event.preventDefault();
        void upload(language, file);
      },
    },
  };
}

function UploadControls({ language, uploads }: { language: Language, uploads: Uploads }) {
  const errorMessage = useErrorMessage();
  const input = useRef<HTMLInputElement>(null);
  const busy = uploads.busy(language);
  const error = uploads.error(language);
  const name = LANGUAGE_NAMES[language];
  return (
    <Stack sx={{ gap: '4px' }}>
      <Stack sx={{ flexDirection: 'row', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <Button variant="outlined" size="small" disabled={busy} onClick={() => { input.current?.click(); }}>
          {busy ? 'Feltöltés…' : `Kép feltöltése, ${name}`}
        </Button>
        <input ref={input} type="file" accept={ACCEPTED} hidden data-testid={`image-file-${language}`}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file !== undefined) void uploads.upload(language, file);
          }}/>
        {uploads.hasOthers(language) && <FormControlLabel label="a többi nyelvhez is" control={
          <Checkbox size="small" checked={uploads.isEveryLanguage(language)} disabled={busy}
            onChange={(event) => { uploads.setEveryLanguage(language, event.target.checked); }}/>}/>}
      </Stack>
      <Typography sx={{ fontSize: '12px', color: MUTED }}>
        PNG, JPEG, WebP vagy SVG. Ide is húzhatod, vagy beillesztheted (Ctrl+V). A cím a mentésig csak az űrlapba kerül.
      </Typography>
      {error !== undefined && <Typography role="alert" sx={{ fontSize: '13px' }} color="error">
        {errorMessage(error)}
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

/** The warnings for images that failed to load in the preview, one per language. */
export function brokenImageWarnings(content: Record<Language, ContentForm>, broken: (url: string) => boolean,
  where = ''): string[] {
  return LANGUAGES.flatMap((language) => {
    const url = content[language].imageUrl.trim();
    return broken(url) ? [`${where}A kép nem töltődik be a böngészőben (${LANGUAGE_NAMES[language]}): ${url}`] : [];
  });
}
