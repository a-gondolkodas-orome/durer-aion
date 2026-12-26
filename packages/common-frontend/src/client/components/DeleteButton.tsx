import { Button } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import type { DeleteResultDto } from '../dto/TeamStateDto';
import { useErrorMessage } from '../utils/error-message';
import { ConfirmDialog, type ConfirmDialogInterface } from './ConfirmDialog';

// Deleting a competition or a problem held in the database from its page,
// once confirmed. The server refuses one still in use; its reason is shown.

export function DeleteButton(props: {
  /** The dialog's title: "A verseny törlése". */
  title: string,
  /** What is deleted, as the dialog names it. */
  name: string,
  /** A warning for the dialog, when what is deleted is still in use. */
  warning?: string,
  /** What deleting means, where it is other than the thing being gone. */
  description?: string,
  /** The buttons' label, where "Törlés" does not say what happens. */
  label?: string,
  remove: () => Promise<DeleteResultDto>,
  /** Where to go once it is gone. */
  after: string,
}) {
  const { label = 'Törlés' } = props;
  const errorMessage = useErrorMessage();
  const { enqueueSnackbar } = useSnackbar();
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogInterface | null>(null);

  const remove = async () => {
    try {
      const result = await props.remove();
      if (result.deleted) window.location.assign(props.after);
      else enqueueSnackbar(result.errors.join(' '), { variant: 'error' });
    } catch (e: unknown) {
      enqueueSnackbar(errorMessage(e), { variant: 'error' });
    }
  };

  return <>
    <Button variant="outlined" color="error" onClick={() => {
      setConfirmDialog({
        title: props.title,
        facts: [{ label: 'Név', value: props.name }],
        description: props.warning ?? props.description ?? 'Végleg törlődik az adatbázisból.',
        confirmLabel: label,
        danger: true,
        confirm: remove,
      });
    }}>{label}</Button>
    <ConfirmDialog confirmDialog={confirmDialog} setConfirmDialog={setConfirmDialog}/>
  </>;
}
