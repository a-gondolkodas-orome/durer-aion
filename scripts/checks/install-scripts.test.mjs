// .npmrc sets ignore-scripts, so no package's install script runs. A package that needs its
// script to work — one that compiles or downloads a native binary — still installs without
// complaint and fails only when something loads it, perhaps only in the Docker image or on one
// developer's OS. This test moves that moment to the pull request that adds it: every package
// the lockfile marks as having an install script has to be named below, with why it works
// without the script. docs/DEPENDENCIES.md § Release-age cooldown.
//
// Read out of the lockfile for the reason socketio-single-copy.test.mjs gives.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
const lockfile = JSON.parse(readFileSync(`${repoRoot}package-lock.json`, 'utf8'));

const worksWithoutItsScript = {
  // The script rebuilds fsevents.node, which the tarball already ships prebuilt; macOS-only and
  // optional, and the file watchers fall back without it.
  fsevents: 'ships fsevents.node prebuilt',
};

const nameOf = path => path.slice(path.lastIndexOf('node_modules/') + 'node_modules/'.length);

describe('install scripts, which .npmrc does not run', () => {
  it('are declared only by packages known to work without them', () => {
    const declaring = [...new Set(
      Object.entries(lockfile.packages)
        .filter(([, entry]) => entry.hasInstallScript)
        .map(([path]) => nameOf(path)),
    )].sort();
    const unknown = declaring.filter(name => !(name in worksWithoutItsScript));

    expect(
      unknown,
      `These packages have an install script, which .npmrc's ignore-scripts skips: ${unknown.join(', ')}\n`
      + 'Check that each works without it — a prebuilt binary in the tarball, or one per platform '
      + 'through optionalDependencies — and if so add it to worksWithoutItsScript in '
      + 'install-scripts.test.mjs with the reason. If it needs the script, choose another package.',
    ).toEqual([]);
  });
});
