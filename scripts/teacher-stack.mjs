#!/usr/bin/env node
// Brings up a teacher server (#573): the stack:prod stack with teachers' own
// competitions turned on. Everything in a teacher server's build is shown to
// teachers, so it is built only from the public repo's `main`, whose code is
// public already, never from the year's private repo, which holds a game
// still secret. This script is that rule: it refuses any other checkout, and
// docker-compose.teacher.yml, the one file that sets TEACHER_ACCOUNTS, is
// added only here (docs/DEPLOYMENT.md § *A teacher server*).

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { repoNameFromRemote } from './deploy-dry-run.mjs';

const PUBLIC_REPO = 'a-gondolkodas-orome/durer-aion';
export const TEACHER_OVERLAY = 'docker-compose.teacher.yml';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ENV_FILE = '.env.docker';

/** Why this checkout may not become a teacher server, or undefined when it
 *  may: it must be the public repo's `main`, as fetched, with nothing edited. */
export const refusalFor = ({ remote, branch, head, originMain, changes }) => {
  const repo = repoNameFromRemote(remote);
  if (repo !== PUBLIC_REPO) {
    return `this checkout is of ${repo}, not ${PUBLIC_REPO}: a teacher server is built only from `
      + 'the public repo, whose code teachers may see';
  }
  if (branch !== 'main') return `this checkout is on ${branch}: a teacher server is built only from main`;
  if (head !== originMain) {
    return `main here is ${head.slice(0, 7)}, origin's is ${originMain.slice(0, 7)}: `
      + 'git pull first, and build only what main holds';
  }
  if (changes !== '') return `the checkout has changes git would commit; a teacher server builds main as it is:\n${changes}`;
  return undefined;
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
  git('fetch', '--quiet', 'origin', 'main');
  const refusal = refusalFor({
    remote: git('remote', 'get-url', 'origin'),
    branch: git('rev-parse', '--abbrev-ref', 'HEAD'),
    head: git('rev-parse', 'HEAD'),
    originMain: git('rev-parse', 'origin/main'),
    changes: git('status', '--porcelain', '--untracked-files=no'),
  });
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
  run(process.execPath, [createRequire(import.meta.url).resolve('turbo/bin/turbo'), 'build', '--filter=online-frontend']);
  run('docker', ['compose', `--env-file=${ENV_FILE}`, 'up', '--build', '--wait'], { COMPOSE_FILE });
}
