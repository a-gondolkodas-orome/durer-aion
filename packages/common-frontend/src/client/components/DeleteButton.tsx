import { Button, Typography } from '@mui/material';
import { Stack } from '@mui/system';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import useSWR from 'swr';
import type { DeleteResultDto } from '../dto/TeamStateDto';
import { useErrorMessage } from '../utils/error-message';
import { MUTED } from './adminStyles';
import { DELETED_PARAM, REVERTED_PARAM } from './CompetitionTable';
import { ConfirmDialog, type ConfirmDialogInterface } from './ConfirmDialog';

// Deleting a competition or a problem held in the database from its page.
// The server's dry run decides up front whether the button is enabled, and
// its reasons are shown beside it; the delete itself asks first.

export interface DeleteButtonProps {
  /** What the dry run is cached under: the entity's kind and id. */
  swrKey: [string, string];
  /** The entity, as the dialog names it: "verseny", "feladat". */
  noun: string;
  /** The entity's name, for the dialog. */
  name: string;
  remove: (options: { dryRun: boolean }) => Promise<DeleteResultDto>;
  /** Where to go once the entity is gone; a revert reloads the page itself. */
  after: string;
}

export function DeleteButton(props: DeleteButtonProps) {
  const errorMessage = useErrorMessage();
  const { enqueueSnackbar } = useSnackbar();
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogInterface | null>(null);
  const { data: dryRun, mutate } = useSWR(['delete', ...props.swrKey], () => props.remove({ dryRun: true }),
    { revalidateOnFocus: false });
  // The code may hold the id too, even where the database's copy is the
  // same and the page says database: deleting is then a revert to the
  // code's copy, and the page stays, showing that.
  const revert = dryRun?.revertsToCode ?? false;
  const label = revert ? 'Visszaállítás a kódban lévőre' : 'Törlés';

  const remove = async () => {
    try {
      const result = await props.remove({ dryRun: false });
      if (!result.deleted) {
        // What changed since the dry run, a team imported say, is the report's to say.
        await mutate(result, { revalidate: false });
        enqueueSnackbar(result.errors.join(' '), { variant: 'error' });
        return;
      }
      const target = revert ? window.location.pathname : props.after;
      window.location.assign(`${target}${target.includes('?') ? '&' : '?'}${revert ? REVERTED_PARAM : DELETED_PARAM}=1`);
    } catch (e: unknown) {
      enqueueSnackbar(errorMessage(e), { variant: 'error' });
    }
  };

  const errors = dryRun?.errors ?? [];
  return (
    <Stack sx={{ alignItems: 'flex-end', gap: '4px' }}>
      <Button variant="outlined" color="error" disabled={dryRun === undefined || errors.length > 0}
        onClick={() => {
          setConfirmDialog({
            title: revert ? `A ${props.noun} visszaállítása` : `A ${props.noun} törlése`,
            facts: [{ label: props.noun[0].toUpperCase() + props.noun.slice(1), value: props.name }],
            description: revert
              ? 'Az adatbázisban tárolt változat törlődik, és ismét a kódban lévő változat érvényes.'
              : `A ${props.noun} végleg törlődik az adatbázisból. Ez nem vonható vissza.`,
            confirmLabel: label,
            danger: true,
            confirm: remove,
          });
        }}>
        {label}
      </Button>
      {errors.map(error => (
        <Typography key={error} sx={{ fontSize: '12px', color: MUTED, maxWidth: '420px', textAlign: 'right' }}>{error}</Typography>
      ))}
      <ConfirmDialog confirmDialog={confirmDialog} setConfirmDialog={setConfirmDialog}/>
    </Stack>
  );
}
