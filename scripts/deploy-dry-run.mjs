#!/usr/bin/env node
// Publishes the testers' dry run — apps/offline-frontend — to the GitHub Pages of the year's
// PRIVATE repo. Both routes run this one script: `npm run deploy` from a maintainer's checkout,
// and the Run workflow button on .github/workflows/dry-run-deploy.yml inside that repo. One code
// path, so what CI publishes is what a maintainer can reproduce locally.
//
// The base path is derived from the repository being deployed to rather than typed in. A
// `/repository-name` placeholder in apps/offline-frontend/package.json, edited by hand and
// remembered not to be committed, is how a secret repo name reaches a public commit (#296).

import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// The public repo. Its Pages is served by pages-deploy.yml from an uploaded artifact, so a
// gh-pages branch pushed here serves nobody — but the mistake is silent, and the checkout it
// would come from is the one every contributor already has.
const PUBLIC_REPO = 'a-gondolkodas-orome/durer-aion';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(repoRoot, 'apps/offline-frontend/dist');

// Both spellings git writes, with or without the `.git` suffix: ssh remotes are
// `git@github.com:owner/repo.git`, and what actions/checkout leaves behind is
// `https://github.com/owner/repo`.
export const repoNameFromRemote = url => {
  const match = /^(?:git@[^:]+:|(?:https?|ssh):\/\/[^/]+\/)(.+?)(?:\.git)?\/?$/.exec(url.trim());
  if (!match) throw new Error(`cannot read a repository name out of the origin remote "${url}"`);
  return match[1];
};

// A trailing slash because vite's `base` needs one, and a leading one because Pages serves a
// project site under the repository name.
export const basePathFor = (remoteUrl, env = process.env) => {
  const repo = repoNameFromRemote(remoteUrl);
  if (repo === PUBLIC_REPO) {
    throw new Error(
      `refusing to deploy the dry run to ${PUBLIC_REPO}: it is the public repository, whose Pages `
      + 'is published by .github/workflows/pages-deploy.yml. Run this from a checkout of the '
      + "year's private repo."
    );
  }
  // An explicit SITE_BASE still wins, which is what makes a wrong-base bug reproducible by hand.
  return env.SITE_BASE || `/${repo.split('/').pop()}/`;
};

const run = (command, args, options = {}) =>
  execFileSync(command, args, {
    cwd: repoRoot,
    stdio: 'inherit',
    ...options,
    env: { ...process.env, ...options.env },
  });

// turbo ships a plain node script as its bin, so run it with the node binary already running this
// one. Not `npx`: on Windows that is `npx.cmd`, which node cannot exec without a shell (#483), and
// no argument here is safe to hand to cmd.exe.
const nodeRequire = createRequire(import.meta.url);

export const binOf = specifier => nodeRequire.resolve(specifier);

const runNode = (specifier, args, options = {}) =>
  run(process.execPath, [binOf(specifier), ...args], options);

// A runner has no git identity configured and gh-pages commits with whatever it finds, so name one
// here rather than let the commit fail on CI only. The same bot .github/workflows/sync.yml commits
// as — and a name git takes literally but RFC 5322 has no room for: that grammar allows square
// brackets only inside a domain literal, so no plain spelling of it parses as an address.
export const COMMITTER = {
  name: 'github-actions[bot]',
  email: 'github-actions[bot]@users.noreply.github.com',
};

// gh-pages as a library rather than as its bin: the bin takes the committer as one `-u` address
// string and runs it through an RFC 5322 parser, which rejects the identity above before git — the
// only thing that ever sees it — gets a say. The library takes the name and the email as separate
// fields and writes them straight into the clone's git config.
export const publish = (dir, options) =>
  new Promise((resolve, reject) => {
    nodeRequire('gh-pages').publish(dir, options, error => (error ? reject(error) : resolve()));
  });

// The private site's protection is that its github.io URL is unguessable, so it must not carry
// a CNAME pointing it at a name anyone can type. True by construction — the site's CNAME lives
// in pages/home/, which this build never touches — and checked so it stays true (#296).
export const assertNoCname = dir => {
  if (existsSync(join(dir, 'CNAME'))) {
    throw new Error(
      `${join(dir, 'CNAME')} exists: a custom domain would move the dry run off the `
      + 'unguessable github.io URL that is the whole of its protection'
    );
  }
};

const step = message => console.log(`\n=== ${message}`);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const remote = execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: repoRoot }).toString();
  const base = basePathFor(remote);

  // Through turbo, for the reason scripts/assemble-site.mjs gives: a bare `npm run build` inside
  // the app has no `^build` in front of it, so a workspace package it imports has no dist (#451).
  step(`Build the competition dry run for ${base}`);
  runNode('turbo/bin/turbo', ['build', '--filter=offline-frontend'], { env: { SITE_BASE: base } });

  assertNoCname(dist);

  step(`Publish ${base} to the gh-pages branch`);
  // Publishing happens in this process, so give gh-pages the same two things the child processes
  // above get explicitly: the repository to push to — the remote read above, not whatever origin
  // the working directory happens to have — and a working directory inside this checkout, which is
  // what its clone cache is resolved against.
  process.chdir(repoRoot);
  await publish(dist, { repo: remote.trim(), user: COMMITTER });

  console.log(`\nthe dry run is published under ${base} — Pages serves it once the branch lands`);
}
