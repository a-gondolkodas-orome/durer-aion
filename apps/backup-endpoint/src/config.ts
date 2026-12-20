// Each function reads only the variables it is given (infra/backup-endpoint.yaml):
// the upload function holds no pepper, the login function no folder. A message
// here names a variable, never its value, since it ends up in the function's log.

type Env = Record<string, string | undefined>;

export interface LoginConfig {
  bucket: string;
  teamsKey: string;
  pepper: string;
  tokenSecret: string;
  /** The round's window, in milliseconds since the epoch: a login outside it is refused. */
  roundStart: number;
  roundEnd: number;
  tokenTtlMs: number;
  /** Wrong codes one source may send in `WRONG_CODE_WINDOW_MS` (login.ts). */
  wrongCodesPerIp: number;
}

export interface UploadConfig {
  bucket: string;
  folder: string;
  tokenSecret: string;
  maxFileBytes: number;
  maxFilesPerTeam: number;
}

/** The defaults #717 settled on; the stack sets them, so they can change without a build. */
export const DEFAULTS = {
  TOKEN_TTL_HOURS: 12,
  WRONG_CODES_PER_IP: 20,
  MAX_FILE_BYTES: 256 * 1024,
  MAX_FILES_PER_TEAM: 2000,
};

const MIN_SECRET_LENGTH = 32;

function required(env: Env, name: string): string {
  const value = env[name];
  if (value === undefined || value === '') throw new Error(`${name} is not set.`);
  return value;
}

function secret(env: Env, name: string): string {
  const value = required(env, name);
  if (value.length < MIN_SECRET_LENGTH) {
    throw new Error(`${name} must be at least ${MIN_SECRET_LENGTH} characters.`);
  }
  return value;
}

// With an offset, so the window does not depend on the function's time zone.
function instant(env: Env, name: string): number {
  const value = required(env, name);
  const ms = Date.parse(value);
  if (!/(Z|[+-][0-9]{2}:[0-9]{2})$/.test(value) || Number.isNaN(ms)) {
    throw new Error(`${name} must be a time with a time zone, such as 2026-11-20T15:00+01:00.`);
  }
  return ms;
}

function positive(env: Env, name: keyof typeof DEFAULTS): number {
  const value = env[name];
  if (value === undefined || value === '') return DEFAULTS[name];
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) throw new Error(`${name} must be a positive number.`);
  return number;
}

const SEGMENT = '[A-Za-z0-9_.-]+';

export function readLoginConfig(env: Env): LoginConfig {
  const roundStart = instant(env, 'ROUND_START');
  const roundEnd = instant(env, 'ROUND_END');
  if (!(roundStart < roundEnd)) throw new Error('ROUND_END must be after ROUND_START.');
  return {
    bucket: required(env, 'BUCKET'),
    teamsKey: env.TEAMS_KEY || 'config/teams.json',
    pepper: secret(env, 'PEPPER'),
    tokenSecret: secret(env, 'TOKEN_SECRET'),
    roundStart,
    roundEnd,
    tokenTtlMs: positive(env, 'TOKEN_TTL_HOURS') * 60 * 60 * 1000,
    wrongCodesPerIp: Math.max(1, Math.floor(positive(env, 'WRONG_CODES_PER_IP'))),
  };
}

export function readUploadConfig(env: Env): UploadConfig {
  const folder = required(env, 'FOLDER');
  const segments = folder.split('/');
  if (!new RegExp(`^${SEGMENT}(/${SEGMENT})*$`).test(folder)
    || segments[0] === 'config' || segments.some(segment => /^\.+$/.test(segment))) {
    throw new Error('FOLDER must be a path of letters, digits, `_`, `.` and `-`, outside config/.');
  }
  return {
    bucket: required(env, 'BUCKET'),
    folder,
    tokenSecret: secret(env, 'TOKEN_SECRET'),
    maxFileBytes: Math.floor(positive(env, 'MAX_FILE_BYTES')),
    maxFilesPerTeam: Math.floor(positive(env, 'MAX_FILES_PER_TEAM')),
  };
}
