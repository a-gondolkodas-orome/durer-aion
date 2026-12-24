import { ChangeEvent, ReactNode, useState } from 'react';
import { Stack } from '@mui/system';
import { Button } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useSnackbar } from 'notistack';
import type { TeamImportResultDto } from '../dto/TeamStateDto';
import { download } from '../utils/download';
import { joinCodesFileName, teamsTsv, TSV } from '../utils/team-tsv';
import { useErrorMessage } from '../utils/error-message';

function summary(result: TeamImportResultDto): string {
  const updated = result.updated > 0 ? ` (${result.updated} frissült)` : '';
  const existing = result.existing > 0 ? `, ${result.existing} már szerepelt${updated}` : '';
  return `${result.successful} résztvevő importálva${existing}, ${result.failed} sor hibás`;
}

/// A TSV of teams, uploaded to the importer row by row, so a file with bad rows
/// still loads the good ones, and the join codes of what landed to download:
/// the organisers' Import/export tab and a teacher's own page (#573), each
/// with its own route and its own `children`, the help on what to write.
/// The text says résztvevő, not csapat, for what a row brings in: a teacher may
/// give each student a code of their own, and the organisers' page says the same.
export function TeamImport(props: {
  importTeams: (file: File) => Promise<TeamImportResultDto>, onImported: () => void, children: ReactNode,
  /** The file of the imported teams' join codes, from the export's rows; the
   *  rows as they are by default. */
  codesFile?: (rows: string[][]) => string,
}) {
  const { enqueueSnackbar } = useSnackbar();
  const errorMessage = useErrorMessage();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<TeamImportResultDto | null>(null);
  // Every import's codes, not the last one's, so one file holds the teams this
  // page imported — late teams' codes to mail without everyone else's.
  const [codes, setCodes] = useState<string[][]>([]);

  const onPick = (event: ChangeEvent<HTMLInputElement>) => {
    setFile(event.target.files?.[0] ?? null);
    // Picking the same file again should still fire a change.
    event.target.value = '';
  };

  const runImport = async (picked: File) => {
    setBusy(true);
    try {
      const answer = await props.importTeams(picked);
      setResult(answer);
      setFile(null);
      if (answer.successful === 0) {
        // A file whose every team is already there is a re-run, not a failure.
        if (answer.failed === 0 && answer.existing > 0) {
          const updated = answer.updated > 0 ? `, közülük ${answer.updated} a fájl szerint frissült` : '';
          enqueueSnackbar(`Nem került be új résztvevő: mind a(z) ${answer.existing} már szerepelt${updated}.`, { variant: 'info' });
          if (answer.updated > 0) props.onImported();
        } else {
          enqueueSnackbar('Egy résztvevő sem került be.', { variant: 'error' });
        }
        return;
      }
      setCodes(held => [...held, ...answer.export_table]);
      props.onImported();
      enqueueSnackbar(summary(answer), { variant: answer.failed === 0 ? 'success' : 'warning' });
    } catch (e: unknown) {
      enqueueSnackbar(errorMessage(e), { variant: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {props.children}
      <Stack sx={{ flexDirection: 'row', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <Button variant="outlined" color="primary" component="label" disabled={busy}>
          Fájl kiválasztása
          {/* Any name: the server reads what the file holds, and says when it is no table. */}
          <input type="file" hidden data-testid="importTeamsFile" onChange={onPick}/>
        </Button>
        <Stack>{file?.name ?? 'Nincs kiválasztott fájl.'}</Stack>
        <Button
          variant="contained"
          color="primary"
          disabled={busy || file === null}
          onClick={() => { if (file !== null) void runImport(file); }}
        >
          {busy ? 'Importálás…' : 'Importálás indítása'}
        </Button>
        {codes.length > 0 && (
          <Button variant="contained" color="primary" onClick={() => { download(joinCodesFileName(), (props.codesFile ?? teamsTsv)(codes), TSV); }}>
            Az importáltak belépőkódjainak letöltése
          </Button>
        )}
      </Stack>
      {result !== null && (
        <Stack data-testid="importTeamsSummary">
          {`${summary(result)}.`}
        </Stack>
      )}
      {result !== null && <ImportMessages result={result}/>}
    </>
  );
}

/// What an import said of the rows, errors in red; nothing for a clean one.
export function ImportMessages({ result }: { result: TeamImportResultDto }) {
  const theme = useTheme();
  const messages = result.logs.value.map((value, index) => ({ value, sev: result.logs.sev[index] }));
  if (messages.length === 0) return null;
  return (
    <Stack sx={{ gap: '4px' }}>
      <Stack sx={{ fontSize: 14 }}>Hibák és figyelmeztetések:</Stack>
      <Stack
        component="ul"
        sx={{ margin: 0, maxHeight: '300px', overflowY: 'auto', fontFamily: 'monospace', fontSize: 13 }}
      >
        {messages.map((message, index) => (
          <li
            key={index}
            style={{ color: message.sev === 'error' ? theme.palette.error.main : theme.palette.text.primary }}
          >
            {message.value}
          </li>
        ))}
      </Stack>
    </Stack>
  );
}
