// Each function reads only the variables it is given (infra/backup-endpoint.yaml):
// the upload function holds no pepper. The round itself is in teams.json, not
// here, so a new round changes no function. A message
// here names a variable, never its value, since it ends up in the function's log.

type Env = Record<string, string | undefined>;

export interface LoginConfig {
  bucket: string;
  teamsKey: string;
  pepper: string;
  tokenSecret: string;
  tokenTtlMs: number;
  /** Wrong codes one source may send in `WRONG_CODE_WINDOW_MS` (login.ts). */
  wrongCodesPerIp: number;
}

export interface UploadConfig {
  bucket: string;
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

function positive(env: Env, name: keyof typeof DEFAULTS): number {
  const value = env[name];
  if (value === undefined || value === '') return DEFAULTS[name];
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) throw new Error(`${name} must be a positive number.`);
  return number;
}

export function readLoginConfig(env: Env): LoginConfig {
  return {
    bucket: required(env, 'BUCKET'),
    teamsKey: env.TEAMS_KEY || 'config/teams.json',
    pepper: secret(env, 'PEPPER'),
    tokenSecret: secret(env, 'TOKEN_SECRET'),
    tokenTtlMs: positive(env, 'TOKEN_TTL_HOURS') * 60 * 60 * 1000,
    wrongCodesPerIp: Math.max(1, Math.floor(positive(env, 'WRONG_CODES_PER_IP'))),
  };
}

export function readUploadConfig(env: Env): UploadConfig {
  return {
    bucket: required(env, 'BUCKET'),
    tokenSecret: secret(env, 'TOKEN_SECRET'),
    maxFileBytes: Math.floor(positive(env, 'MAX_FILE_BYTES')),
    maxFilesPerTeam: Math.floor(positive(env, 'MAX_FILES_PER_TEAM')),
  };
}
