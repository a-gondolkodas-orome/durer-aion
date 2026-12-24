import { TextField } from '@mui/material';
import { slugOfName } from './relay-form';

/// A new problem's name as a teacher gives it (#573): any text, from which its
/// id's slug is made. The lists show the slug, so the field says what it will be.
export function ProblemNameField(props: { value: string, error: boolean, disabled?: boolean, onChange: (name: string) => void }) {
  const shown = slugOfName(props.value);
  return (
    <TextField label="A feladat rövid neve" value={props.value} sx={{ flex: '1 1 320px' }} error={props.error} disabled={props.disabled}
      placeholder="Háromszög területe" slotProps={{ inputLabel: { shrink: true } }}
      helperText={props.error ? 'Adj nevet a feladatnak.'
        : shown === '' || shown === props.value.trim() ? 'Erről ismered fel később, a diákok nem látják.'
          : `Erről ismered fel később, a diákok nem látják. A listákban így szerepel: ${shown}`}
      onChange={(event) => { props.onChange(event.target.value); }}/>
  );
}
