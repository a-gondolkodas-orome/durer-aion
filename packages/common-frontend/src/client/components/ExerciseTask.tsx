import React, { useState } from "react";
import { Stack } from "@mui/system";
import { ButtonBase, Dialog, IconButton, Typography } from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation, Trans } from "react-i18next";

// latex.js's element, which each app's index.html defines.
declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'latex-js': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & { hyphenate?: string };
    }
  }
}

export interface ExerciseTaskProps {
  task: string;
  serial: number;
  availablePoints: number;
  pictureUrl: string | null;
  /** The heading's language where it is not the page's, as on the admin page. */
  language?: string;
  /** Whether the picture loaded, for the problem editor to warn of one that does not. */
  onPictureLoad?: (loaded: boolean) => void;
}

// Both sizes stretch small figures, at the cost of some blur: in the panel to
// its width, enlarged to the whole window.
const fittedImage: React.CSSProperties = { display: 'block', width: '100%', height: 'auto', maxHeight: '70vh', objectFit: 'contain', cursor: 'zoom-in' };
const enlargedImage: React.CSSProperties = { display: 'block', width: '100%', height: '100%', objectFit: 'contain', cursor: 'zoom-out' };

export const ExerciseTask: React.FunctionComponent<ExerciseTaskProps> = (props: ExerciseTaskProps) => {
  const { t } = useTranslation(undefined, props.language === undefined ? undefined : { lng: props.language });
  const [enlarged, setEnlarged] = useState(false);
  const close = () => setEnlarged(false);
  return <Stack>
    <Trans t={t} sx={{ fontSize: '20px' }}
      i18nKey='relay.task'
      values={{ num: props.serial, availablePoints: t('general.points', { count: props.availablePoints }) }}
      />
    {/* As a text child, so no HTML in a problem's text reaches the page: a teacher
        can write one that organisers and participants open. latex.js reads the
        element's text once, so the key gives a changed task a new element. */}
    <div><latex-js key={props.task} hyphenate="false">{`${props.task}\n`}</latex-js></div>
    {props.pictureUrl && <>
      <ButtonBase onClick={() => setEnlarged(true)} disableRipple
        sx={{ display: 'block', width: '100%', marginTop: '30px', '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' } }}>
        <img src={props.pictureUrl} style={fittedImage} alt={t('relay.taskImage')}
          onLoad={() => props.onPictureLoad?.(true)} onError={() => props.onPictureLoad?.(false)}/>
      </ButtonBase>
      <Typography variant="caption" sx={{ textAlign: 'center', mt: 1 }}>{t('relay.zoomImage')}</Typography>
      {/* A click anywhere, Esc, or the close button shrinks it back. It covers the
          snackbar layer (Layout's 1400), which would hide the close button: nothing
          can be submitted from here, and a persistent snackbar is still there after. */}
      <Dialog open={enlarged} onClose={close} fullScreen onClick={close} sx={{ zIndex: 1500 }}
        slotProps={{ paper: { sx: { backgroundColor: 'background.paper', padding: '2vmin' } } }}>
        <img src={props.pictureUrl} style={enlargedImage} alt={t('relay.taskImage')}/>
        <IconButton onClick={close} aria-label={t('general.close')}
          sx={{ position: 'absolute', top: 8, right: 8, backgroundColor: 'background.paper' }}>
          <CloseIcon />
        </IconButton>
      </Dialog>
    </>}
  </Stack>

}
