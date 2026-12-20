import { codeHash, normaliseCode } from './codes.ts';

/** What the login function knows of a team. */
export interface TeamRecord {
  teamId: string;
  teamName: string;
  competitionId: string;
}

/** `config/teams.json`: the round's teams keyed by `codeHash` of their join code. */
export interface TeamsFile {
  version: 1;
  teams: Record<string, TeamRecord>;
}

// A team id and a competition id become part of an S3 key and of the scoring
// script's folder names, so they are held to what is safe in both: never all
// dots, which a folder name would read as `.` or `..`.
const ID = /^(?!\.+$)[A-Za-z0-9_.-]{1,100}$/;
const HASH = /^[0-9a-f]{64}$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** teams.json as the login function reads it; throws if it is not one. */
export function parseTeamsFile(text: string): TeamsFile {
  const file: unknown = JSON.parse(text);
  if (!isRecord(file) || file.version !== 1 || !isRecord(file.teams)) {
    throw new Error('teams.json is not a version 1 teams file.');
  }
  const teams: Record<string, TeamRecord> = {};
  for (const [hash, team] of Object.entries(file.teams)) {
    if (!HASH.test(hash) || !isRecord(team)
      || typeof team.teamId !== 'string' || !ID.test(team.teamId)
      || typeof team.teamName !== 'string'
      || typeof team.competitionId !== 'string' || !ID.test(team.competitionId)) {
      throw new Error('teams.json holds an entry that is not a team.');
    }
    teams[hash] = { teamId: team.teamId, teamName: team.teamName, competitionId: team.competitionId };
  }
  return { version: 1, teams };
}

const COLUMNS = { teamName: 'Teamname', competitionId: 'Competition', teamId: 'ID', code: 'Login Code' } as const;

/** teams.json from the TSV `npm run teams:export` writes from the database: every
 * row needs the team's ID, its Login Code and a competition id rather than a
 * name. An import's `.tsv.export` reads the same, but holds only the teams that
 * import added, so it is not what to build from. The messages are the organisers', so Hungarian, and
 * name a row by its line, never by its code. */
export function buildTeamsFile(tsv: string, pepper: string): { file: TeamsFile, errors: string[] } {
  const lines = tsv.replace(/\r/g, '').split('\n');
  const header = lines[0].split('\t').map(cell => cell.trim().toLowerCase());
  const position = Object.fromEntries(Object.entries(COLUMNS).map(
    ([key, name]) => [key, header.indexOf(name.toLowerCase())])) as Record<keyof typeof COLUMNS, number>;
  const missing = Object.entries(COLUMNS).filter(([key]) => position[key as keyof typeof COLUMNS] < 0)
    .map(([, name]) => name);
  if (missing.length > 0) {
    return { file: { version: 1, teams: {} }, errors: [`Az első sorból, a fejlécből hiányzik: ${missing.join(', ')}.`] };
  }

  const teams: Record<string, TeamRecord> = {};
  const errors: string[] = [];
  const teamIds = new Set<string>();
  lines.slice(1).forEach((line, index) => {
    if (line.trim() === '') return;
    const where = `${index + 2}. sor`;
    const cells = line.split('\t');
    const cell = (key: keyof typeof COLUMNS) => (cells[position[key]] ?? '').trim();
    const code = normaliseCode(cell('code'));
    const team = { teamId: cell('teamId'), teamName: cell('teamName'), competitionId: cell('competitionId') };
    if (code === null) {
      errors.push(`${where}: a Login Code nem 111-2222-333 alakú. Az npm run teams:export kimenete kell, abban van a kód.`);
    } else if (!ID.test(team.teamId)) {
      errors.push(`${where}: az ID hiányzik vagy nem azonosító. Az npm run teams:export kimenete kell, abban van az ID.`);
    } else if (!ID.test(team.competitionId)) {
      errors.push(`${where}: a Competition nem verseny-azonosító. Az npm run teams:export kimenetében az azonosító van.`);
    } else if (team.teamName === '') {
      errors.push(`${where}: a Teamname üres.`);
    } else {
      const hash = codeHash(pepper, code);
      if (hash in teams) {
        errors.push(`${where}: ez a belépőkód egy korábbi sorban is szerepel.`);
      } else if (teamIds.has(team.teamId)) {
        errors.push(`${where}: ez az ID egy korábbi sorban is szerepel.`);
      } else {
        teams[hash] = team;
        teamIds.add(team.teamId);
      }
    }
  });
  return { file: { version: 1, teams }, errors };
}
