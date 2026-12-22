# Dependency updates

Every dependency is pinned exactly, in every workspace — `save-exact` in
`.npmrc` keeps new ones that way — so nothing moves without a visible diff. A
shared package is pinned to the same number everywhere, since differing exact
pins force npm to nest a duplicate, which some packages do not survive (the
typescript note in
[`apps/strategy-practice/package.json`](../apps/strategy-practice/package.json));
`npm ls <package>` showing one deduped install is the check. Peer dependencies
keep ranges: they state compatibility, not an install.

`npm run update:minors` is the routine sweep, the report script run with
`--write`: it bumps every pin to the newest release inside its major, across all
workspaces at once, then prints what to run next. It never crosses a major.

`.github/workflows/dependency-report.yml` runs on the 1st of each month and keeps
one `OPS` issue in sync with whatever is behind: every workspace's dependencies,
every action pinned in `.github/workflows/`, the `.nvmrc`, and the docker image
each deployment runs. `npm run report:outdated` prints the same table on demand;
it needs nothing from node_modules, so the workflow installs nothing.

<details><summary>Why a report rather than dependabot, and what a row means</summary>

A row is one *upgrade*, not one package. The same name pinned at two versions is
two rows rather than one reporting a version it is not; the `written down in`
column lists every file the bump has to touch, which is the honest measure of how
big it is. `DOCKER_IMAGES` in `scripts/dependency-report.mjs` says how far each
image is allowed to reach, and the header comment of the same file says why it
asks the registry directly rather than running `npm outdated` or `npm audit`. `package-lock.json` is still what
`npm ci` installs, and everything here that compares a version reads it.

The report opens no pull requests — upgrading stays deliberate, majors one at a
time as in
[#253](https://github.com/a-gondolkodas-orome/durer-aion/pull/253). Two
versions are written down in files no `package.json` names: Node and Playwright.
`npm test` fails until every copy agrees, and
`check-versions.test.mjs` is the list
of where they are — the `.nvmrc` row's count comes from it.
</details>

## Release-age cooldown

`.npmrc` sets `min-release-age=7`: whenever npm *resolves* — an `npm install`
after `update:minors`, a new dependency — it takes only versions published at
least 7 days earlier, transitive ones included. A hijacked release is usually
caught and unpublished within hours or days, so a week keeps it out of the
lockfile. `npm ci` installs the lockfile as written and is unaffected; npm
11.10 is the first to read the setting, hence the `devEngines` floor.
`allow-git=none` beside it refuses dependencies fetched from a git URL, which
nothing here has.

`ignore-scripts=true` covers what the cooldown misses: an older release that turns
hostile, or one that slips through the window. Install scripts are how such a
package usually runs its code, here inside `npm ci` in the deploy workflow and
the Docker build. Only `fsevents` declares an install script, and it ships
prebuilt. A package that needs its script would install without complaint
and break only when loaded, so `install-scripts.test.mjs` fails on any new one
that declares a script: whether it works without it is decided in the pull
request that adds it.

The window is per version, not per package: a package that releases daily
still resolves to its newest week-old release. The report and its `--write` sweep
read the same number from `.npmrc` and propose only what npm will install; a
newer release still inside the window is left for the next sweep.

The one cost is a security fix younger than the window. Advisories arrive
through Dependabot alerts, not the report, and npm says so rather than staying
quiet: `npm audit fix` warns that the fix was blocked and exits non-zero. Once
the fix is checked by hand, take it on purpose — pin it and install with
`--min-release-age=0` for that one command, in a commit that says why. The
script never walks a pin like that back.

## Held back deliberately

The report still lists these, in a section of their own, so the `Major` count
above it is the work actually waiting (#409). Each stays until its named blocker
moves (#317). `HELD_BACK` in
[`scripts/dependency-report.mjs`](../scripts/dependency-report.mjs) mirrors the four
names, and `scripts/dependency-report.test.mjs` fails when the two lists stop
agreeing.

- **`koa` 2 → 3**: the server's Koa app is constructed by boardgame.io, which
  pins `koa@^2` — the backend's own `koa` entry only has to agree with the
  instance it receives. Nothing here constructs a Koa 3 app to upgrade.
- **`@koa/router` 10 → 15**: same shape — the backend never constructs a router,
  it types `server.router`, boardgame.io's own `@koa/router@10` instance. v15's
  types do not even structurally match that object.
- **`typescript` 6.0 → 7**: `typescript-eslint` caps `typescript` at `<6.1.0`,
  and 6.0 is the highest version inside the cap. That cap is the only remaining
  blocker: every tsconfig is off the `node10` resolution 7.0 removes.
- **`@types/node` past the Node major**: not a blocker but a policy — the types
  track the Node major the repo actually runs (`.nvmrc`), so they move when Node
  does.
