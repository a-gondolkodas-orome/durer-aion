import { Stack } from '@mui/system';
import { Button, Link } from '@mui/material';
import { CompetitionSummaryDto, TeamModelDto } from '../dto/TeamStateDto';
import { useImportTeams } from '../hooks/user-hooks';
import { download } from '../utils/download';
import { InfoTip } from './InfoTip';
import { CompetitionImport } from './CompetitionImport';
import { CompetitionExport } from './CompetitionExport';
import { ResultsExport } from './ResultsExport';
import { joinCodesFileName, teamTsvRow, teamsTsv, TSV } from '../utils/team-tsv';
import { TeamImport } from './TeamImport';

/// Where teams come in and where their secrets go out. The import runs on the
/// same importer as `npm run teams:import` (TeamImport.tsx). Each row names its team's
/// competition, so one file can fill the C, D and E competitions of a round at
/// once; the Versenyek tab says what to write for each. The export is every
/// team with its join code and credentials, in the import's own format. Below them, the
/// competitions' own import and export, a bundle file each way, then the round's
/// results, which carry the join codes too.
export function ImportExport(props: {
  teams: TeamModelDto[], onImported: () => void, onOpenCompetitions: () => void,
  onCompetitionsImported: () => void,
  competitions: CompetitionSummaryDto[], onTeamsLoaded: (teams: TeamModelDto[]) => void,
}) {
  const importTeams = useImportTeams();
  return (
    <Stack sx={{ gap: '32px', padding: '10px' }}>
      <Stack sx={{ flexDirection: { xs: 'column', md: 'row' }, gap: '32px' }}>
        <Stack sx={{ gap: '16px', flex: '1 1 0', minWidth: 0 }}>
          <Stack component="h3" sx={{ margin: 0, fontSize: 18, fontWeight: 500 }}>Résztvevők importálása</Stack>
          <TeamImport importTeams={importTeams} onImported={props.onImported}>
            <ImportHelp onOpenCompetitions={props.onOpenCompetitions}/>
          </TeamImport>
        </Stack>
        <Stack sx={{ gap: '16px', flex: '1 1 0', minWidth: 0 }}>
          <Stack component="h3" sx={{ margin: 0, fontSize: 18, fontWeight: 500 }}>Résztvevők exportálása</Stack>
          <Stack sx={{ fontSize: 14 }}>
            Az összes résztvevő a belépőkódjával és a credentials-szel, az importálás oszlopaival. A fájl titkos
            adatokat tartalmaz: aki egy résztvevő belépőkódját ismeri, beléphet a nevében.
          </Stack>
          <Stack sx={{ flexDirection: 'row' }}>
            <Button
              variant="outlined"
              color="primary"
              disabled={props.teams.length === 0}
              onClick={() => { download(joinCodesFileName(), teamsTsv(props.teams.map(teamTsvRow)), TSV); }}
            >
              {`Mind a(z) ${props.teams.length} résztvevő letöltése belépőkódokkal`}
            </Button>
          </Stack>
        </Stack>
      </Stack>
      <Stack sx={{ flexDirection: { xs: 'column', md: 'row' }, gap: '32px' }}>
        <Stack sx={{ flex: '1 1 0', minWidth: 0 }}>
          <CompetitionImport onImported={props.onCompetitionsImported}/>
        </Stack>
        <Stack sx={{ flex: '1 1 0', minWidth: 0 }}>
          <CompetitionExport/>
        </Stack>
      </Stack>
      <ResultsExport teams={props.teams} competitions={props.competitions} onTeamsLoaded={props.onTeamsLoaded}/>
    </Stack>
  );
}

/// What the import takes, column by column: what an organiser needs at a
/// glance is in sight, the rest behind an ⓘ beside its column.
function ImportHelp(props: { onOpenCompetitions: () => void }) {
  return (
    <Stack sx={{ fontSize: 14, gap: '8px', '& ul': { margin: 0, paddingLeft: '20px' }, '& li': { margin: '4px 0' } }}>
      <span>
        Táblázatkezelőből CSV-ként mentett táblázat (Excelben: „CSV UTF-8”), vagy tabulátorral tagolt szöveg, ahogy
        az export írja; a fájl neve mindegy. Tabulátorral tagolt fájlban az idézőjel a mező része, ezért ha egy mezőben
        vessző, idézőjel vagy sortörés van, CSV kell. Az első sora a fejléc. Az oszlopok sorrendje tetszőleges, az ismeretlenek kimaradnak.
      </span>
      <span>Kötelező oszlopok:</span>
      <ul>
        <li><b>Név</b>: a résztvevő neve, egy csapaté vagy egy diáké</li>
        <li>
          <b>Verseny</b>: a résztvevő versenye, a{' '}
          <Link component="button" variant="inherit" onClick={props.onOpenCompetitions} sx={{ verticalAlign: 'baseline' }}>
            Versenyek fül
          </Link>{' '}
          szerint, például 20 online C
          <InfoTip label="Verseny">
            A verseny neve vagy azonosítója. Soronként más lehet, így egy fájlban több verseny résztvevői is lehetnek.
          </InfoTip>
        </li>
      </ul>
      <span>Elhagyható vagy üresen hagyható oszlopok:</span>
      <ul>
        <li><b>Email</b>, <b>Egyéb</b></li>
        <li>
          <b>ID</b>, <b>Belépőkód</b>, <b>Credentials</b>: üresen a szerver generálja
        </li>
        <li>
          <b>Indítás ettől</b>, <b>Indítás eddig</b>: a résztvevő saját indítási ablaka a versenyé helyett
          <InfoTip label="Indítás ettől, Indítás eddig">
            Időzónás időpont, például 2026-11-20T15:00+01:00; az Indítás eddig elhagyható. Tesztkódnak tág ablak való, például
            2001-től 2099-ig, egy később író résztvevőnek a saját napja. Csak azt korlátozza, mikor kezdhet játékot: az elkezdett játék
            végig fut.
          </InfoTip>
        </li>
      </ul>
      <span>
        A sorok egyenként kerülnek be: a hibás sorok kimaradnak, a többi bekerül. Az itt importáltak
        belépőkódjait az importálás után megjelenő gomb adja, az összesét a Résztvevők exportálása rész.
      </span>
    </Stack>
  );
}
