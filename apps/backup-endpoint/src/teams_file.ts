import { codeHash } from './codes.ts';

/** When a team may log in: from `opensAt` until `closesAt`, or on without one.
 * ISO 8601 with an offset, as the live round's start windows are. */
export interface LoginWindow {
  opensAt: string;
  closesAt?: string;
}

/** What the login function knows of a team. */
export interface TeamRecord {
  teamId: string;
  teamName: string;
  competitionId: string;
  /** The team's own window, in place of the round's: a testing code, or a team
   * writing the round late. */
  window?: LoginWindow;
}

export interface Round {
  /** Names the round, and the folder its uploads go to. */
  name: string;
  window: LoginWindow & { closesAt: string };
}

/** `config/teams.json`: everything the endpoint knows of a round, so that a new
 * round replaces this file and nothing else. The teams are keyed by `codeHash`
 * of their join code. */
export interface TeamsFile {
  version: 1;
  round: Round;
  teams: Record<string, TeamRecord>;
}

// A round's name, a team id and a competition id become part of an S3 key and
// of the scoring script's folder names, so they are held to what is safe in
// both: never all dots, which a folder name would read as `.` or `..`.
const ID = /^(?!\.+$)[A-Za-z0-9_.-]{1,100}$/;
const HASH = /^[0-9a-f]{64}$/;

export const isId = (value: unknown): value is string => typeof value === 'string' && ID.test(value);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

// With an offset, so a window does not depend on the time zone of what reads it.
export const isInstant = (value: unknown): value is string =>
  typeof value === 'string' && /T.*(Z|[+-][0-9]{2}:[0-9]{2})$/.test(value) && !Number.isNaN(Date.parse(value));

function isWindow(value: unknown): value is LoginWindow {
  if (!isRecord(value) || !isInstant(value.opensAt)) return false;
  if (value.closesAt === undefined) return true;
  return isInstant(value.closesAt) && Date.parse(value.opensAt) < Date.parse(value.closesAt);
}

const isRound = (value: unknown): value is Round =>
  isRecord(value) && isId(value.name) && isWindow(value.window) && value.window.closesAt !== undefined;

export const isOpen = ({ opensAt, closesAt }: LoginWindow, now: number): boolean =>
  Date.parse(opensAt) <= now && (closesAt === undefined || now < Date.parse(closesAt));

/** teams.json as the login function reads it; throws if it is not one. */
export function parseTeamsFile(text: string): TeamsFile {
  const file: unknown = JSON.parse(text);
  if (!isRecord(file) || file.version !== 1 || !isRound(file.round) || !isRecord(file.teams)) {
    throw new Error('teams.json is not a version 1 teams file.');
  }
  const teams: Record<string, TeamRecord> = {};
  for (const [hash, team] of Object.entries(file.teams)) {
    if (!HASH.test(hash) || !isRecord(team) || !isId(team.teamId) || !isId(team.competitionId)
      || typeof team.teamName !== 'string' || (team.window !== undefined && !isWindow(team.window))) {
      throw new Error('teams.json holds an entry that is not a team.');
    }
    teams[hash] = {
      teamId: team.teamId, teamName: team.teamName, competitionId: team.competitionId,
      ...(team.window !== undefined && { window: team.window }),
    };
  }
  return { version: 1, round: file.round, teams };
}

/** teams.json of `teams`, read back as the login function will read it, so
 * what it would refuse is refused before it is uploaded. */
export function buildTeamsFile(round: Round, teams: readonly (TeamRecord & { joinCode: string })[], pepper: string): TeamsFile {
  return parseTeamsFile(JSON.stringify({
    version: 1, round,
    teams: Object.fromEntries(teams.map(({ joinCode, ...team }) => [codeHash(pepper, joinCode), team])),
  }));
}
