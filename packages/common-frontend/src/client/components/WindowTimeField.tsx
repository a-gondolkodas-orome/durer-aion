import { Button, InputAdornment, TextField } from '@mui/material';
import type { SxProps } from '@mui/material/styles';
import { useState, type ReactNode } from 'react';
import { isWindowTime, localInputValue, windowTime } from '../utils/window-time';

/// What the field reports for a date half filled in, which the browser gives as
/// an empty one: taken for empty, it would drop the window or its end unsaid.
/// It is no time, so every check of a window refuses it.
export const INCOMPLETE_TIME = 'hiányos';

/// One end of a start window: the browser's own date and time picker, in the
/// browser's time zone, over the text a window stores (`windowTime`). A stored
/// time stays as it is until the field is changed. "Most" fills in the current time.
export function WindowTimeField(props: {
  label: string, value: string, onChange: (value: string) => void,
  /** What the "Most" button's name says it fills, where the label is not it. */
  nowName?: string,
  helperText?: ReactNode, error?: boolean, size?: 'small', sx?: SxProps,
}) {
  const { value, onChange } = props;
  // What was typed is shown as typed while it is still the value: on the way to
  // 2026 the year reads 0002, and writing the field from such a time could
  // change what is being typed.
  const [typed, setTyped] = useState<{ text: string, value: string }>();
  const shown = typed?.value === value ? typed.text : localInputValue(value);
  const broken = value !== '' && !isWindowTime(value);
  // A half-filled field may send no change event, so leaving or submitting it checks too.
  const settle = (input: HTMLInputElement) => {
    if (input.validity.badInput) {
      if (value !== INCOMPLETE_TIME) onChange(INCOMPLETE_TIME);
    } else if (input.value === '' && value === INCOMPLETE_TIME) {
      onChange('');
    }
  };
  return (
    <TextField type="datetime-local" label={props.label} value={shown} size={props.size} sx={props.sx}
      error={props.error === true || broken}
      helperText={broken ? 'Hiányos vagy hibás időpont.' : props.helperText}
      slotProps={{
        inputLabel: { shrink: true },
        // The year would otherwise take six digits.
        htmlInput: { max: '9999-12-31T23:59' },
        input: { endAdornment: (
          <InputAdornment position="end">
            <Button size="small" aria-label={`${props.nowName ?? props.label}: most`}
              onClick={() => { onChange(windowTime()); }}>Most</Button>
          </InputAdornment>
        ) },
      }}
      onChange={(event) => {
        const input = event.target as HTMLInputElement;
        const next = input.value !== '' ? windowTime(new Date(input.value))
          : input.validity.badInput ? INCOMPLETE_TIME : '';
        setTyped({ text: input.value, value: next });
        onChange(next);
      }}
      onBlur={(event) => { settle(event.target as HTMLInputElement); }}
      onKeyDown={(event) => { if (event.key === 'Enter' && event.target instanceof HTMLInputElement) settle(event.target); }}/>
  );
}
