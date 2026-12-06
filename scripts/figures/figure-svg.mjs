#!/usr/bin/env node
// npm run figure:svg -- [FILE.tex...]: runs tikz-to-svg.sh in its docker image
// on each file, wherever it is, or on stdin given none, and writes the SVGs to
// the gitignored output/ beside this script. Each file's own directory is
// mounted read-only, so only the file and what it \inputs are seen.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const output = resolve(here, 'output');
const image = 'durer-tikz-to-svg';

const docker = (args, stdio = 'inherit') => {
  const { status, error } = spawnSync('docker', args, { stdio });
  if (error) {
    console.error(`docker: ${error.message}`);
    process.exit(1);
  }
  return status;
};

if (docker(['build', '-q', '-t', image, here], ['ignore', 'ignore', 'inherit']) !== 0) process.exit(1);
mkdirSync(output, { recursive: true });

// The SVGs are the invoking user's, not root's; Windows has no uid to give.
const user = process.getuid ? ['-u', `${process.getuid()}:${process.getgid()}`] : [];
const run = (mounts, args) =>
  docker(['run', '--rm', '-i', ...user, '-v', `${output}:/output`, '-e', 'OUTPUT=/output', ...mounts, image, ...args]);

// npm runs a script from the root; INIT_CWD is where it was typed.
const cwd = process.env.INIT_CWD ?? process.cwd();
const files = process.argv.slice(2).map(file => resolve(cwd, file));
let failed = 0;
if (files.length === 0) {
  failed += run([], []) === 0 ? 0 : 1;
}
for (const file of files) {
  // docker would make a missing directory, as root, to mount it.
  if (!existsSync(file)) {
    console.error(`${file}: no such file`);
    failed++;
    continue;
  }
  if (run(['-v', `${dirname(file)}:/input:ro`, '-w', '/input'], [basename(file)]) !== 0) {
    console.error(`${file}: failed`);
    failed++;
  }
}
console.log(`in ${output}`);
process.exit(failed ? 1 : 0);
