import { useSnackbar } from 'notistack';
import { useTeacherRepo } from '../client-repo-context';
import type { ConfirmDialogInterface } from '../components/ConfirmDialog';
import type { PracticeLinkDto } from '../dto/TeamStateDto';
import { useErrorMessage } from '../utils/error-message';

// Turning a competition's practice on and off (#573) and copying its link,
// for the list of competitions and the competition's own page alike.

/** The dialogs that turn practice on and off, each calling `changed` with the
 *  link as it then stands. */
export function usePracticeSwitch(changed: (competitionId: string, link: PracticeLinkDto) => Promise<unknown>) {
  const repo = useTeacherRepo();
  const errorMessage = useErrorMessage();
  const { enqueueSnackbar } = useSnackbar();
  const change = async (competitionId: string, request: Promise<PracticeLinkDto>) => {
    try {
      await changed(competitionId, await request);
    } catch (e: unknown) {
      enqueueSnackbar(errorMessage(e), { variant: 'error' });
    }
  };
  return {
    /** On at once, for a set no one plays as a competition: there is nothing to warn of. */
    turnOnNow: (competitionId: string) => change(competitionId, repo.turnPracticeOn(competitionId)),
    /** `name` where the page shows more competitions than the one. */
    turnOn: (competitionId: string, name?: string): ConfirmDialogInterface => ({
      title: 'Gyakorlás bekapcsolása',
      facts: name === undefined ? undefined : [{ label: 'Feladatsor', value: name }],
      description: 'A linkkel bárki, belépőkód nélkül, bármikor megoldhatja a feladatsort, és ügyeskedve a válaszokat is '
        + 'megnézheti. Ha ezzel a feladatsorral versenyt is tartasz, csak a verseny után kapcsold be.',
      confirmLabel: 'Bekapcsolás',
      confirm: () => change(competitionId, repo.turnPracticeOn(competitionId)),
    }),
    turnOff: (competitionId: string): ConfirmDialogInterface => ({
      title: 'Gyakorlás kikapcsolása',
      description: 'A link nem nyílik meg többé. Ha később újra bekapcsolod, új linket kapsz.',
      confirmLabel: 'Kikapcsolás',
      danger: true,
      confirm: () => change(competitionId, repo.turnPracticeOff(competitionId)),
    }),
  };
}

export function useCopyLink() {
  const { enqueueSnackbar } = useSnackbar();
  return async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      enqueueSnackbar('A link a vágólapra került.', { variant: 'info' });
    } catch {
      enqueueSnackbar('A másolás nem sikerült, jelöld ki kézzel.', { variant: 'error' });
    }
  };
}
