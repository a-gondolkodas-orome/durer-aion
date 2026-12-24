#!/usr/bin/env node
// Brings up a teacher server (#573): the stack:prod stack with teachers' own
// competitions turned on. Its one rule is that the live competition's server,
// built from the year's private repo, never opens to teachers: the script
// refuses a checkout of any repo but the public one, and
// docker-compose.teacher.yml, the one file that sets TEACHER_ACCOUNTS, is
// added only here (docs/DEPLOYMENT.md § *A teacher server*).

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { repoNameFromRemote } from './deploy-dry-run.mjs';

const PUBLIC_REPO = 'a-gondolkodas-orome/durer-aion';
export const TEACHER_OVERLAY = 'docker/docker-compose.teacher.yml';

/** What the frontend's build is told: its login page is before any join code, so
 *  the build is how it knows its participants come from a teacher. */
export const FRONTEND_ENV = { VITE_TEACHER_SERVER: 'on' };

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ENV_FILE = '.env.docker';

/** Why this checkout may not become a teacher server, or undefined when it
 *  may: one whose origin is the public repo. */
export const refusalFor = (remote) => {
  const repo = repoNameFromRemote(remote);
  if (repo === PUBLIC_REPO) return undefined;
  return `this checkout is of ${repo}, not ${PUBLIC_REPO}: a teacher server is built only from `
    + 'the public repo, never the live competition\'s private one';
};

/** The compose files a teacher server's commands use: the ones `.env.docker`
 *  names in COMPOSE_FILE (DEPLOYMENT.md § 8, the TLS overlay), or the default,
 *  and the teacher overlay after them. Given to compose as COMPOSE_FILE in the
 *  environment, which wins over the env file's. */
export const composeFilesFor = (envFile) => {
  // The last assignment wins, as in compose's own reading of the file.
  const named = [...envFile.matchAll(/^\s*COMPOSE_FILE\s*=\s*(.*?)\s*$/gm)].pop()?.[1]
    .replace(/^(['"])(.*)\1$/, '$2');
  const files = named ? named.split(':').filter(each => each !== '') : ['docker-compose.yml'];
  return [...files.filter(each => each !== TEACHER_OVERLAY), TEACHER_OVERLAY].join(':');
};

const git = (...args) => execFileSync('git', args, { cwd: repoRoot }).toString().trim();

const run = (command, args, env = {}) =>
  execFileSync(command, args, { cwd: repoRoot, stdio: 'inherit', env: { ...process.env, ...env } });

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const refusal = refusalFor(git('remote', 'get-url', 'origin'));
  if (refusal !== undefined) {
    console.error(`refusing to bring up a teacher server: ${refusal}`);
    process.exit(1);
  }
  const envPath = join(repoRoot, ENV_FILE);
  if (!existsSync(envPath)) {
    console.error(`${ENV_FILE} is missing: npm run setup writes it, then fill in its secrets`);
    process.exit(1);
  }
  const COMPOSE_FILE = composeFilesFor(readFileSync(envPath, 'utf8'));
  console.log(`compose files: ${COMPOSE_FILE}`);

  // turbo with the node running this, as deploy-dry-run.mjs does, for the reason it gives.
  run(process.execPath, [createRequire(import.meta.url).resolve('turbo/bin/turbo'), 'build', '--filter=online-frontend'], FRONTEND_ENV);
  run('docker', ['compose', `--env-file=${ENV_FILE}`, 'up', '--build', '--wait'], { COMPOSE_FILE });
}
