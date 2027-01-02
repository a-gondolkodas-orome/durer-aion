import { Box, Button, Chip, IconButton, Link, Tab, Table, TableBody, TableCell, TableHead, TableRow, Tabs, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import Archive from '@mui/icons-material/Archive';
import Edit from '@mui/icons-material/Edit';
import Code from '@mui/icons-material/Code';
import Storage from '@mui/icons-material/Storage';
import { Stack } from '@mui/system';
import { type ReactNode, useState } from 'react';
import useSWR from 'swr';
import { editionSchoolYear, localizeProblem } from 'schemas';
import type { CompetitionConfig, Language, Problem } from 'schemas';
import { AdminCompetitionDto, ProblemUseDto } from '../dto/TeamStateDto';
import { useCompetition, useDeleteCompetition } from '../hooks/user-hooks';
import { useErrorMessage } from '../utils/error-message';
import { windowText } from '../utils/window-time';
import { CARD_PADDING, cardSx, MUTED, pageSx, pageTitleSx, sectionTitleSx } from './adminStyles';
import { useSavedNotice } from './EditPageParts';
import { CopyableText, ROUND_NAMES, competitionTitle, slug } from './CompetitionTable';
import { useAdminArea, useAdminPaths } from './admin-area';
import { type Change, CodeVersion } from './Changes';
import { DeleteButton } from './DeleteButton';
import { ExerciseTask } from './ExerciseTask';
import { Loading } from './Loading';
import { TableFrame } from './TableFrame';

// A competition's own admin page, /admin/competition/:id: its settings, its
// relay's problems with their answers, and each problem as a team sees it.
// Read-only, for in-code and database competitions alike, linking to the
// edit page; one held in the database is deleted here, which for a copy of one
// held in code, shown beside it, brings the code's back.

const LANGUAGE_NAMES: Record<Language, string> = { hu: 'Magyar', en: 'Angol' };

/// Where a competition is held, and what that means for changing it.
const STORAGE: Record<AdminCompetitionDto['storedIn'], string> = {
  archive: 'archívum, a kódban: csak az indítási ablaka módosítható',
  code: 'kód',
  database: 'adatbázis',
  'database-overriding-code': 'adatbázis, a kódban lévő, ettől eltérő változat helyett',
};

/// A relay's problem held elsewhere than its competition: an icon, named by
/// its tooltip.
function StoredElsewhere({ storedIn }: { storedIn: AdminCompetitionDto['storedIn'] }) {
  const Icon = storedIn === 'archive' ? Archive : storedIn === 'code' ? Code : Storage;
  return <Icon fontSize="small" sx={{ color: MUTED }}
    titleAccess={storedIn === 'archive' ? 'Archivált feladat' : storedIn === 'code' ? 'Kódban tárolt feladat'
      : storedIn === 'database' ? 'Adatbázisban tárolt feladat'
        : 'Adatbázisban tárolt feladat, a kódban lévő, ettől eltérő változat helyett'}/>;
}

function describeUse(use: ProblemUseDto): string {
  return `${competitionTitle({ id: use.competitionId, metadata: use.metadata })} · ${use.position}. · ${use.points} pont`;
}

/// `beforeSettings` and `afterSettings` are what an area adds of its own: under
/// the title, and between the settings and the relay.
export function CompetitionPage(props: { competitionId: string, beforeSettings?: ReactNode, afterSettings?: ReactNode }) {
  useSavedNotice();
  const errorMessage = useErrorMessage();
  const getCompetition = useCompetition();
  const paths = useAdminPaths();
  const { teacher } = useAdminArea();
  const { data, error } = useSWR(['team/admin/competitions', props.competitionId],
    ([, id]) => getCompetition(id));

  return (
    <Stack sx={pageSx} data-testid="competitionPage">
      <Box component="nav" aria-label="Útvonal" sx={{ fontSize: '14px', color: MUTED }}>
        <Link href={paths.competitions}>{teacher ? 'Feladatsorok' : 'Versenyek'}</Link> › {data === undefined ? props.competitionId : competitionTitle(data)}
      </Box>
      {error !== undefined && <Typography role="alert" color="error">{errorMessage(error)}</Typography>}
      {data === undefined && error === undefined && <Loading/>}
      {data !== undefined && <CompetitionDetails data={data} beforeSettings={props.beforeSettings} afterSettings={props.afterSettings}/>}
    </Stack>
  );
}

function CompetitionDetails({ data, beforeSettings, afterSettings }: {
  data: AdminCompetitionDto, beforeSettings?: ReactNode, afterSettings?: ReactNode,
}) {
  const { teacher } = useAdminArea();
  const { competition } = data;
  const [language, setLanguage] = useState<Language>(competition.languages[0] ?? 'hu');
  const deleteCompetition = useDeleteCompetition();
  const paths = useAdminPaths();
  const archived = data.storedIn === 'archive';
  return <>
    <Stack sx={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
      <Typography component="h1" sx={pageTitleSx}>{competitionTitle(data)}</Typography>
      <Stack sx={{ flexDirection: 'row', gap: '12px' }}>
        {data.inCode !== undefined && <DeleteButton title="A kódban lévő változat visszaállítása" name={competitionTitle(data)}
          label="Visszaállítás a kódból"
          description={'Az adatbázisban lévő változat törlődik, és az ezután induló meccsek a kódban lévővel mennek. '
            + `A verseny indítási ablaka is a kódbeli lesz: ${windowText(data.inCode.startWindow ?? null)}.`}
          remove={() => deleteCompetition(data.id)} after={paths.competitions}/>}
        {data.storedIn !== 'code' && !archived && data.inCode === undefined && <DeleteButton title={teacher ? 'A feladatsor törlése' : 'A verseny törlése'} name={competitionTitle(data)}
          remove={() => deleteCompetition(data.id)} after={paths.competitions}/>}
        <Button variant="contained" href={paths.competitionEdit(data.id)}>{archived ? 'Indítási ablak' : 'Szerkesztés'}</Button>
      </Stack>
    </Stack>
    {data.inCode !== undefined && <CodeVersion title="Ez a verseny a kódban is megvan"
      changes={competitionChanges(data.inCode, competition)}/>}
    {beforeSettings}
    {/* A teacher's are in the headings, but for a window stored earlier, which their editor removes. */}
    {!teacher && <Settings data={data}/>}
    {teacher && data.startWindow != null && <Typography role="note" sx={{ fontSize: '14px' }}>
      Versenyként csak ekkor indítható: {windowText(data.startWindow)}. A szerkesztőoldalon egy mentés megszünteti ezt a korlátot.
    </Typography>}
    {afterSettings}
    {competition.relay !== undefined && <>
      <Stack>
        <Typography component="h2" sx={sectionTitleSx}>
          Váltó · {competition.relay.problems.length} feladat · {competition.relay.durationMinutes} perc
        </Typography>
        <Typography sx={{ fontSize: '13px', color: MUTED }}>
          Összesen {competition.relay.problems.reduce((sum, { points }) => sum + points, 0)} pont.
          A „Használja” oszlop minden {teacher ? 'feladatsort' : 'versenyt'} felsorol, amelyre a feladat javítása kihat.
        </Typography>
      </Stack>
      <RelayTable data={data}/>
      <Stack sx={{ gap: '16px' }}>
        <Typography component="h2" sx={sectionTitleSx}>Így látja a résztvevő</Typography>
        {competition.languages.length > 1 && <Tabs value={language} onChange={(_, value: Language) => { setLanguage(value); }}
          aria-label="Nyelv" sx={{ borderBottom: 1, borderColor: 'divider' }}>
          {competition.languages.map(each => <Tab key={each} value={each} label={LANGUAGE_NAMES[each]}/>)}
        </Tabs>}
        {data.relayProblems.map(({ problem, points, storedIn }, index) => (
          <ProblemPreview key={`${index}-${problem.id}`} problem={problem} points={points} serial={index + 1}
            language={language} competitionId={data.id} readOnly={storedIn === 'archive'}/>
        ))}
      </Stack>
    </>}
    {teacher && <Stack sx={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: '6px', fontSize: '13px', color: MUTED }}>
      Azonosító, a résztvevők fájlból importálásához: <CopyableText text={data.id}/>
    </Stack>}
  </>;
}

/// A competition's settings, a line each, `startWindow` the text of its window.
function configRows(competition: CompetitionConfig, startWindow = windowText(competition.startWindow ?? null)): [string, string][] {
  const { metadata } = competition;
  return [
    ...(metadata.kind === 'competition' ? [
      ['Kiadás', `${metadata.edition}. (${editionSchoolYear(metadata.edition)})`],
      ['Forduló', ROUND_NAMES[metadata.round]],
      ['Kategória', metadata.category],
    ] satisfies [string, string][] : []),
    ...labelRows('Címke', metadata.label, competition),
    ['Nyelvek', competition.languages.map(each => LANGUAGE_NAMES[each]).join(', ')],
    ['Váltó', competition.relay === undefined ? 'nincs'
      : `${competition.relay.problems.length} feladat · ${competition.relay.durationMinutes} perc`],
    ['Stratégiás játék', competition.strategy === undefined ? 'nincs'
      : `${competition.strategy.gameId} · ${competition.strategy.durationMinutes} perc`],
    ['Indítási ablak', startWindow],
    ['Továbbjutás', competition.advancingPoints === undefined ? 'nincs megadva' : `${competition.advancingPoints} pont`],
    ...labelRows('Befejező üzenet', competition.finishMessage, competition),
  ];
}

/// What differs from the code's copy to the database's, setting by setting,
/// the relay's problems by their ids, since two may share a slug.
export function competitionChanges(inCode: CompetitionConfig, served: CompetitionConfig): Change[] {
  const rows = (competition: CompetitionConfig) => new Map([
    ...configRows(competition),
    ['A váltó feladatai', (competition.relay?.problems ?? [])
      .map(({ problemId, points }, index) => `${index + 1}. ${problemId} · ${points} pont`).join('\n')] as const,
  ]);
  const [before, after] = [rows(inCode), rows(served)];
  return [...new Set([...before.keys(), ...after.keys()])]
    .map(name => ({ name, before: before.get(name) ?? '', after: after.get(name) ?? '', text: name.startsWith('Befejező üzenet') }))
    .filter(change => change.before !== change.after);
}

/// The settings, on the organisers' page alone.
function Settings({ data }: { data: AdminCompetitionDto }) {
  const { competition } = data;
  const windowSet = JSON.stringify(data.startWindow ?? null) !== JSON.stringify(data.configStartWindow ?? null);
  const rows: [string, string][] = [
    ['Azonosító', competition.id],
    ['Tárolás', STORAGE[data.storedIn]],
    // Shown where anyone but the organisers wrote it: a teacher (#573).
    ...data.createdBy == null ? [] : [['Készítette', data.author ?? data.createdBy] satisfies [string, string]],
    ...configRows(competition, `${windowText(data.startWindow ?? null)}${windowSet ? ' (itt megadva)' : ''}`),
  ];
  return (
    <TableFrame>
      <Table size="small" aria-label="Beállítások">
        <TableBody>
          {rows.map(([label, value]) => (
            <TableRow key={label}>
              <TableCell component="th" scope="row" sx={{ width: '220px', color: MUTED }}>{label}</TableCell>
              <TableCell sx={{ whiteSpace: 'pre-wrap' }}>{value}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableFrame>
  );
}

/// A row per language a localized text has, under the competition's
/// languages first, so a text missing in one of them shows as missing.
function labelRows(name: string, label: Partial<Record<Language, string>> | undefined, competition: CompetitionConfig):
  [string, string][] {
  if (label === undefined) return [];
  const languages = [...new Set([...competition.languages, ...Object.keys(label) as Language[]])];
  return languages.map(each => [
    languages.length > 1 ? `${name} (${LANGUAGE_NAMES[each].toLowerCase()})` : name,
    label[each] ?? 'hiányzik',
  ]);
}

function RelayTable({ data }: { data: AdminCompetitionDto }) {
  const { languages } = data.competition;
  const paths = useAdminPaths();
  // A teacher's problems are all Hungarian (`teacherCompetitionErrors`).
  const { teacher } = useAdminArea();
  return (
    <TableFrame>
      <Table size="small" aria-label="A váltó feladatai" sx={{ minWidth: teacher ? '700px' : '900px' }}>
        <TableHead>
          <TableRow>
            <TableCell>#</TableCell>
            <TableCell>Feladat</TableCell>
            <TableCell>Pont</TableCell>
            <TableCell>Válasz</TableCell>
            {!teacher && <TableCell>Nyelvek</TableCell>}
            <TableCell>Használja</TableCell>
            <TableCell><Box component="span" sx={visuallyHidden}>Szerkesztés</Box></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.relayProblems.map(({ problem, points, storedIn, uses }, index) => (
            <TableRow key={`${index}-${problem.id}`}>
              <TableCell><Link href={`#feladat-${index + 1}`}>{index + 1}</Link></TableCell>
              <TableCell>
                <Stack sx={{ flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                  <span title={problem.id} style={{ fontWeight: 500 }}>{slug(problem.id)}</span>
                  {/* Only where it differs from the competition's: in a relay held
                      in one place throughout, a mark on every row says nothing */}
                  {storedIn !== data.storedIn && <StoredElsewhere storedIn={storedIn}/>}
                </Stack>
                <Box sx={{ fontSize: '12px', color: MUTED, maxWidth: '330px', whiteSpace: 'nowrap', overflow: 'hidden',
                  textOverflow: 'ellipsis' }}>
                  {localizeProblem(problem, languages[0] ?? 'hu').problemText}
                </Box>
              </TableCell>
              <TableCell>{points}</TableCell>
              <TableCell>{problem.answer}</TableCell>
              {!teacher && <TableCell>
                <Stack sx={{ flexDirection: 'row', gap: '4px', flexWrap: 'wrap' }}>
                  {languages.map(each => problem.content[each] === undefined
                    ? <Chip key={each} size="small" color="warning" label={`${each.toUpperCase()} hiányzik`}
                      title="Ezen a nyelven egy másik nyelv szövege jelenik meg"/>
                    : <Chip key={each} size="small" color="success" variant="outlined" label={each.toUpperCase()}/>)}
                </Stack>
              </TableCell>}
              <TableCell sx={{ fontSize: '13px' }}>
                {/* This competition's own uses unlinked: the page is already open */}
                {uses.map(use => (
                  <Box key={`${use.competitionId}-${use.position}`}>
                    {use.competitionId === data.id ? describeUse(use)
                      : <Link href={paths.competition(use.competitionId)}>{describeUse(use)}</Link>}
                  </Box>
                ))}
              </TableCell>
              <TableCell>{storedIn !== 'archive' && <ProblemEditLink competitionId={data.id} problemId={problem.id}/>}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableFrame>
  );
}

/// The link to a problem's editor.
function ProblemEditLink(props: { competitionId: string, problemId: string }) {
  const paths = useAdminPaths();
  return (
    <IconButton size="small" href={paths.problemEdit(props.problemId, props.competitionId)}
      aria-label={`Szerkesztés: ${slug(props.problemId)}`}
      title="Szerkesztés">
      <Edit fontSize="inherit"/>
    </IconButton>
  );
}

function ProblemPreview(props: {
  problem: Problem, points: number, serial: number, language: Language, competitionId: string, readOnly: boolean,
}) {
  const { problemText, imageUrl } = localizeProblem(props.problem, props.language);
  return (
    <Stack id={`feladat-${props.serial}`} sx={{ ...cardSx, position: 'relative', padding: CARD_PADDING, gap: '12px' }}>
      {!props.readOnly && <Box sx={{ position: 'absolute', top: '12px', right: '12px' }}>
        <ProblemEditLink competitionId={props.competitionId} problemId={props.problem.id}/>
      </Box>}
      <ExerciseTask task={problemText} serial={props.serial} availablePoints={props.points} pictureUrl={imageUrl ?? null}
        language={props.language}/>
      <Typography sx={{ fontSize: '14px' }}>Válasz: <strong>{props.problem.answer}</strong></Typography>
    </Stack>
  );
}
