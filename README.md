# Durer Online Round framework

Real-time multiplayer framework for online math competitions with interactive
games, built on top of boardgame.io. The public demos are the
[relay practice site](https://gyakorlo.durerinfo.hu/valto/), in Hungarian, and
the [strategy games](https://gyakorlo.durerinfo.hu/jatekok/), which offer
English as well.

[`CHANGELOG.md`](CHANGELOG.md) sums up the notable changes, about a month at a
time.

# Getting Started

New here? [`CONTRIBUTING.md`](CONTRIBUTING.md) is the shorter way in.

## Requirements

- [Node.js](https://nodejs.org/), the version in [`.nvmrc`](./.nvmrc) —
  `nvm use` anywhere in the repo picks it up. Another 24.x will most likely work
  too, but CI runs exactly this one.
- [Docker](https://www.docker.com/), with your user in the `docker` group so the
  commands below need no `sudo` — `docs/DEPLOYMENT.md` has the three lines that do
  it. Plain `sudo docker …` works too, but never `sudo npm run …`: that runs npm
  as root and leaves root-owned files behind in `node_modules`.

## The whole online-round stack in four commands

```bash
npm ci
npm run setup         # creates the gitignored .env files from their samples
npm run stack:up      # builds the site, then starts nginx + backend + postgres
npm run teams:import  # loads scripts/test.tsv
```

Coming back to a checkout you already have — switching to a branch to review it,
say — is `npm run stack:up` on its own, preceded by `npm ci` when that branch
changed `package-lock.json`. No script installs for you. Every `dev:*` script and
`stack:up` seed the env files first, which is silent when there is nothing to do.

Open `http://localhost` and log in with the join code `000-0000-000`. That is
the whole online round: the site teams see, the game server they play against,
and the database behind it.

| where | what |
| --- | --- |
| `http://localhost` | the competition site — team login, chooser, relay and strategy matches |
| `http://localhost/admin` | the admin pages; basic auth, user `admin`, password `ADMIN_CREDENTIALS` from `.env.docker` |
| `localhost:5432` | postgres, not a web page: `npm run stack:psql` for a psql inside its container, with no password and nothing to install; or a database client or `psql -h localhost -U postgres`, password `POSTGRESQL_PASSWORD` from `.env.docker`. The tables' names are capitalised, so SQL quotes them: `select * from "Teams";` |

`stack:up` returns once the containers are actually up and fails if they are
not, and it runs in the background. `npm run stack:logs` follows all three
containers (Ctrl-C stops watching, not the stack); `npm run stack:down` stops
it. The imported teams cover the reference competitions
(`reference.ts`), which no real round was held with:
`000-0000-000` is in the full round, `001-0000-000` and `002-0000-000` in the
two strategy-only ones, `003-0000-000` in the relay-only one, with a thousand
more behind them.

**Only one of the two flows at a time.** The stack's postgres and
`npm run db:up` both bind 5432, so `stack:up` fails while the other one holds
it. Stop the one you are not using first.

<details><summary>In the dev container, and moving the port</summary>

Everything above works unchanged: the inner dockerd publishes port 80 on the
container's own interfaces, VS Code forwards it, and `http://localhost` is the
address. In a Codespace take the address from VS Code's **Ports** panel instead
— it is a rewritten `*.app.github.dev` URL. A port appears there only once
something binds it, so an empty panel means the stack is not running.

If something already holds port 80, `WEB_PORT=8080 npm run stack:up` moves the
stack; read `8080` for `80` in everything above.
</details>

<details><summary>When a URL shows nothing</summary>

`npm run stack:ps` says which services are up, `npm run stack:logs` why one is
not. If `stack:up` itself fails with `network <id> does not exist`, that is
docker's own state — usually its daemon restarted while an earlier stack was
still around. `npm run stack:down` and retry; if it repeats, restart docker. The
`postgresdb` volume survives all of that, so imported teams do not need loading
again.
</details>

<details><summary>Editing code with the stack up</summary>

The backend reloads itself: `stack:up` adds the `docker-compose.dev.yml`
overlay, which mounts the backend and shared package sources and runs
`npm run dev:server` in the container. `npm run stack:logs` is where you see it
reload, and where a crash on your edit shows up. Routing changes and Koa hooks
are the exception, and a new backend dependency needs the image rebuilt —
`stack:up` again.

nginx serves the frontend from `apps/online-frontend/dist` on the host, so a
frontend change needs `npx turbo build --filter=online-frontend` and a page
reload — the same build `stack:up` runs, and the only one the stack reads. The
docker-less route below reloads it for you.

`stack:up` deliberately builds no further than that: the offline dry run, the
two practice sites and the backend's host-side bundle are not what the
containers serve, and building them here only made `stack:up` an accidental
whole-repo check. `npm run build` is still that check, and CI's `build` job is
where it is enforced.
</details>

## Running it without docker (except the database)

Everything reloads, including the frontend. Three terminals, then the import
once, then `http://localhost:5173`:

```bash
npm run db:up       # postgres in a throwaway container
npm run dev:server  # backend on :8000
npm run dev:online  # frontend on :5173
npm run teams:import:local
```

Vite proxies the backend's routes and the socket to `:8000`
(`apps/online-frontend/vite.config.ts` carries the same map as
`apps/online-frontend/nginx/nginx.conf`), so the page talks to one origin as it
does behind nginx — the session cookie needs that. It is still Vite standing in
for nginx, so anything touching routing, the socket transport or the built
assets wants a `stack:up` run before you believe it.

`db:up` keeps its data inside the throwaway container, so stopping it discards
everything. The docker stack keeps postgres in a named volume:
`npm run stack:down` preserves it, `npm run stack:down -- --volumes` wipes it.

### Which of the two a review needs

Reaching for `stack:up` out of habit pays for an image build on changes that
never touch the image. This route is enough for game logic, the boards and
any backend route the vite proxy carries — and it reloads while you are still
reading the diff. Take `stack:up` when the change is one Vite cannot stand in
for: nginx and its routing, the socket transport, the session cookie's `Secure`
flag, the built bundle itself, or the admin pages, whose behaviour behind the
proxy nobody has walked (see *Admin* below). When in doubt the
paragraph above is the rule — Vite is standing in for nginx, so anything about
nginx wants the stack.

## Running the production stack

```bash
npm run stack:prod
```

What a deployed instance runs (see [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md)): the same
compose file without the dev overlay, so the container runs the server compiled
into the image instead of a watcher, code changes need the command again, and
postgres is reachable only from the `backend` container. Detached like
`stack:up`. Worth a run before a competition, and before merging anything that
touches the `Dockerfile`, nginx or the routes.

# Operations

## Admin

The admin pages are at `http://localhost/admin`, user `admin`, password from
`.env.docker`; `/admin/<teamId>` opens one team directly, and
`/admin/competition/<competitionId>` one competition, with its relay's problems and
answers, linked from the **Versenyek** tab. Each problem there opens its editor,
whose fix reaches every relay using the problem, for the matches started after
it. Once a team of any of those competitions has started, the answer no longer
changes, and a problem held in code only with a deploy. A database
competition's edit page composes its relay: problems added, removed, reordered
and re-pointed, until a team of it starts. A new problem, or a **Másolat** of a
shared one, which replaces it in that relay only, is written with the
competition on its save, under an id from the same generator as
`npm run new-id`. **+ Meglévő feladat** picks problems the database already
holds, by id or slug or by a competition using them: they join by id, so a fix
to one reaches every relay that picked it. **+ Új verseny** on the
**Versenyek** tab opens the same page with an empty draft, at
`/admin/competition/new`: while its slug field is empty, the id's slug follows
the edition, round and category, or an `other` one's címke; the save fixes it. The tab shows competitions of the
`other` kind, practice sets and the like, only once **Egyéb versenyek
mutatása** is ticked.

Team import has two paths: `npm run teams:import`, which runs
`scripts/import_teams.sh` inside the container and redirects the export it
prints to `scripts/test.tsv.export`, and the admin page's
**Import/export** tab, which uploads the file to `PUT /team/admin/import`. The
same tab downloads every team with its join code, in the import's own format,
whenever the codes are to be mailed out: the one download on the admin page that
carries a login secret. The team list's CSV leaves out the ID too, since a team's
GUID is its session cookie's value.

Both take a table as text, whatever the file is called: a CSV separated by
semicolons (Excel's, where the decimal mark is a comma, as in Hungarian) or
commas, quoted as a CSV quotes, or tab-separated text; in UTF-8, UTF-16 or
Windows-1250 (Hungarian Excel's plain CSV). The header says which separator, and
a workbook such as an `.xlsx` is refused with a word on saving it as CSV. The
export is tab-separated whatever came in. A file mixing UTF-8 with another
encoding, such as two lists joined, is read as Windows-1250, garbling its UTF-8
accents, with a warning naming the line where it stops being UTF-8.

A tab-separated file is read as it is, quotes and all, so that the export comes
back unchanged — a team called `"Pi"` stays so. A spreadsheet's tab-delimited
save, Excel's "Unicode text" included, quotes a cell holding a comma, a quote or
a line break, and those quotes would then be read as part of the cell: a
spreadsheet's list goes in as CSV. A tab-separated cell that looks quoted that
way is imported as it is and named, by line, in a warning.

Both read the columns by their header, in any order and any case:
`Teamname` and `Competition` are required, `Email`, `Other`, `ID`, `Login Code`,
`Credentials`, `Opens At` and `Closes At` may be left out, and a column the import
does not know is ignored. A file whose first line is not such a header is refused
whole.

`Opens At` and `Closes At` give a team a start window of its own, in place of its
competition's: ISO 8601 with an offset, such as `2026-11-20T15:00+01:00`, with
`Closes At` optional. A testing code gets a wide one, such as 2001 to 2099, and
a team writing the round late gets its own day. The window decides only when a
match may start: a match started inside it runs its full time.
The teams of `scripts/test.tsv` take the reference competitions in turn
(`reference.ts`): `000` the full round, `001` and
`002` the two strategy-only ones and `003` the relay-only one, and so on. Those
logging in with `006-0000-000`, `007-0000-000` and `008-0000-000` have a window
that has not opened yet, one that has closed, and one that is open, in that
order; the rest have none, so `000` to `003` can start at any time.

A competition's own window, which every team without one of its own follows, is
the `startWindow` of its config, set on the competition's edit page, which the
**Versenyek** tab's window column links to. A competition in
`packages/problem-bank/banks/` keeps its config in code, so the page stores the
window it sets apart, in place of the config's; giving it the config's window
back takes that away. Neither the team's window nor the competition's means any time. The
server decides a start by its own clock, and the team's page reads the window by
the server's clock too, not the browser's.

`Competition` is the competition the row's team enters, by edition, round and
category (`20 online C`; `20. internetes C` works too) or by its id, so one file
holds a whole round's registrations, the online round's C, D and E competitions
at once. The tab's table of competitions, newest first, gives what to write for
each, and the export writes the id. A row naming no competition, or one the
registry lacks, fails on its own and the rest go in. A team name is unique
within its competition only, and a team plays the matches its competition has.

A row naming a team that is already in its competition is that team: re-running
a grown list adds the late teams, and re-running a corrected one fixes a bad
import, since the file's `Email`, `Opens At` and `Closes At` win, a blank cell
clearing them. A file without a column leaves its field as it is; the two window
columns are one window, so a file with either sets both. `Other` is never
overwritten, as the admin page's
resets note the replaced match there, and a row whose `ID`, `Login Code` or
`Credentials` is not that team's fails.

`scripts/admin.py` is the post-competition scoring pull. Run it on your own
machine, from a checkout, against the production site, not on the competition
server: it needs Python packages the server has no reason to carry.

On macOS or Linux:

```bash
python3 -m venv .venv
.venv/bin/pip install -r scripts/requirements.txt
DURER_BASE_URL=https://verseny.durerinfo.hu .venv/bin/python scripts/admin.py   # prompts for the password
```

On Windows, in PowerShell:

```powershell
py -m venv .venv
.venv\Scripts\pip install -r scripts\requirements.txt
$env:DURER_BASE_URL = 'https://verseny.durerinfo.hu'; .venv\Scripts\python scripts\admin.py
```

It writes the match data (`match_data_*.json`), the results, one file per
competition (`durer-results-<year>-<competition id>.tsv`), and the bundle of
everything the database holds (`durer-competitions-<UTC date and time>.json`,
§ *In the database, and back into code*), to
`scripts/admin-output/`, wherever it is run from.

- `DURER_ADMIN_PASSWORD` — the backend's `ADMIN_CREDENTIALS`; the script holds
  no credential of its own. Unset it prompts, and with no terminal to prompt on
  it stops rather than sending an unauthenticated request.
- `DURER_BASE_URL` — defaults to `http://localhost:8000`, right against
  `dev:server`, for trying the script on local data. Against the docker stack it
  must be `http://localhost`: port 8000 is not published, nginx proxies `/team`
  and `/game`.
- `DURER_COMPETITIONS` — the competitions to export, their ids separated by
  commas, as the admin page's **Versenyek** tab lists them; unset, every
  competition. An id the server does not have stops the script before it
  downloads anything. The bundle holds the whole database whatever it names.

Whether the browser's password prompt appears for the admin pages' XHRs under
the `dev:online` proxy has not been walked, so check them against `stack:up`.

## The other sites

Each runs with no backend and no database, and each persists to localStorage.

| what | run it | notes |
| --- | --- | --- |
| the offline dry run (`/proba-verseny/`) | `npm run dev:offline` | the rehearsal of the competition round, against the in-browser bot. With `VITE_S3_*` set — the competition-year build, not this one — every strategy move also uploads a `_stratstep_` file, and its `log` is the entries the live round's admin dump serves |
| the reference competitions' dry run (`/minta-verseny/`) | `VITE_DRY_RUN_ROUND=reference npm run dev:offline` | the same app over `reference.ts` in place of the rehearsed round, logging in with `900-0000-000` to `903-0000-000`: the full round, the two strategy-only competitions and the relay-only one. Unlinked from the home page, being for developers |
| the relay practice site (`/valto/`) | `npm run dev:relay-practice` | #224 replaced the frozen 2023 build |
| the strategy practice site (`/jatekok/`) | `npm run dev:strategy-practice` | on port 8012, not 5173 |

The Pages site assembles all three plus a home page:

```bash
npm run site:build   # home + /jatekok/ + /proba-verseny/ + /minta-verseny/ + /valto/ into site/
npm run site:serve   # on http://localhost:4321
npm run site:smoke   # opens each app in Chromium and fails on what does not load
```

`site:build` is the same script `.github/workflows/pages-deploy.yml` runs, base
paths and the CNAME assertion included, so this is the artifact a push to `main`
would publish. Worth a look before merging anything that touches an app on the
site, because the workflow going green *is* the cutover — there is no staging
step between it and gyakorlo.durerinfo.hu. What it cannot reproduce is the
upload itself and GitHub's serving behaviour around 404s. To match CI's clean
tree and Node as well, run it under
`docker run -v "$PWD":/w -w /w node:$(cat .nvmrc) npm run site:build`.

<details><summary>The strategy practice site is a workspace, but not like the others</summary>

`apps/strategy-practice` was merged in from the durer-jatekok repository with
its history, and renamed from `apps/practice` when the relay practice app
arrived (pre-rename history: `git log -- apps/practice`). Its vite config binds
all interfaces and pins port 8012, so it forwards out of the dev container with
no extra setup and does not collide with the 5173 the other frontends share.

`npm ci`, `npm run lint`, `npm run build`, `npm run typecheck` and `npm test` at
the root cover it — the lint as one more workspace turbo runs eslint in, under its
own config, the tests through its own vite config, which the root
`vitest.config.mts` lists as a second project;
[`apps/strategy-practice/AGENTS.md`](apps/strategy-practice/AGENTS.md) § *How
this app sits in the monorepo* has the why. Its suite alone is
`npm test --workspace=strategy-practice`, from anywhere.

**Do not run `npm ci` from `apps/strategy-practice`.** There is one lockfile, at
the root; from a workspace directory npm installs that workspace's subtree and
leaves the root's own dependencies unmet, while exiting 0.
[`apps/strategy-practice/AGENTS.md`](apps/strategy-practice/AGENTS.md) is the
authority on everything under that directory.
</details>

## The checks CI runs

```bash
npm run lint          # also the formatter — `npm run lint:fix` applies it
npm run typecheck
npm test
npm run build
npm run i18n:check
npm run spell-check
npm run stack:build   # needs docker; the other six do not
npm run site:build && npm run site:smoke   # needs Playwright's Chromium
```

`npm run check` runs the six that need no docker or browser, in one command and cheapest
first, so a misspelt word costs seconds rather than the two or three minutes the
whole set takes. It is what to run before pushing; `stack:build` is separate because it
needs docker, and the site smoke test because it needs a browser and a full site
build.

<details><summary>Why formatting is ESLint's, and what it deliberately leaves alone</summary>

Every workspace carries `lint` and `lint:fix`, which is what turbo runs; to lint
one while you work in it, `npm run lint --workspace=<name>` is that one process,
and `npx eslint .` from its directory is the same subtree under whichever config
governs it. Neither builds anything: they read the other packages' types from
whatever their `dist` holds, which `npm run lint` builds first. `eslint.stylistic.mjs` holds the character-level rules both configs import —
spacing, blank lines, final newlines — while the rules that decide where a line
*breaks* stay per-workspace. `npm run lint:fix` applies them, and
`.vscode/settings.json` runs the same fixes on save. They are `@stylistic` rules
because eslint core's formatting rules are deprecated and frozen. The shared set
excludes anything that moves code between lines: layout here is often
deliberate, and a formatter that re-prints from the AST cannot tell a grid from
an accident. `.editorconfig` covers indentation for new code, and quote style is
enforced only where the code already agrees on one — that module says which, and
why the rest is left alone.
</details>

<details><summary>What the i18n check covers, and how to keep a key in its sight</summary>

`npm run i18n:check` compares English against Hungarian in
`packages/common-frontend/public/locales` and `apps/strategy-practice/src/locales`,
and reads the code for keys nobody uses or nobody defines. Text typed straight
into JSX — between tags, in a `{…}` child, or in a label, title, placeholder or
alt — is caught by `npm run lint` instead (`eslint.i18n.mjs`); each config says
what it leaves out, among them the admin page, which is Hungarian on purpose.

- **Lint does not see** an attribute on an SVG element or `<a>` — the
  screen-reader labels on a board's cells; JSX passed through an attribute other
  than a label (`fallback={<p>…</p>}`); a label inside a props object
  (`inputProps={{ 'aria-label': … }}`); or anything inside a variable named in
  capitals, which the plugin takes for a constant. A review is what catches
  those.

- **Keys are literals** at `t('…')` or `i18nKey="…"`, in a
  `useTranslation('<namespace>')` scope or written `namespace:key`.
- **A key picked at run time** is named in a comment, which counts as a use:
  ```tsx
  // t('disclaimer.interfaceDescriptionOfflineMode'), t('disclaimer.interfaceDescription')
  <Trans i18nKey={isOffline ? 'disclaimer.interfaceDescriptionOfflineMode' : 'disclaimer.interfaceDescription'} />
  ```
  The strategy practice `catalog` (game names by `gameList.ts` key) is left out of
  the unused check instead; `gameList.test.ts` covers it.
- **Both languages carry the same placeholders and tags.** A word that differs by
  language is two keys: `cond ? t('times.twice') : t('times.once')`.
- **Tags with attributes** go through `components`:
  ```tsx
  <Trans t={t} i18nKey="intro" components={{ durerinfo: <a href="https://durerinfo.hu" /> }} />
  // "intro": "… a <durerinfo>Dürer Versenyen</durerinfo> szerepeltek."
  ```
  Bare `<br/>`, `<strong>`, `<i>`, `<p>` need none; strategy practice adds `<b>`,
  `<em>`, `<code>`. Text with a literal `<` uses `t()`, not `<Trans>`.
- **English plurals** are `key_one` / `key_other` with `count`; Hungarian keeps
  the bare `key`. The check does not see these forms: a missing or misnamed
  plural form, or a wrong placeholder in one, passes.
- **A new locale folder** goes in three places: `i18n:check` and `spell-check` in
  `package.json`, `i18n-ally.localesPaths` in `.vscode/settings.json`.

</details>

<details><summary>What the spell check covers, and where its vocabulary lives</summary>

`npm run spell-check` checks English and Hungarian alike (via
`@cspell/dict-hu-hu`, with both British and American spellings accepted), past
competition problem text included — the same config the VS Code Code Spell
Checker extension reads. It covers every source file in the repository —
TypeScript, `.js`/`.mjs`/`.cjs`, Python and markdown — along with the
translation JSONs, the files under dot directories included: hence the three
globs in the script over one shared extension list, since `**/*` alone skips
`.github/` and friends. The data files are ignored outright in `cspell.json`:
`teamData.ts` for its arbitrary team names and `scripts/test.tsv` for the same
reason.

Vocabulary the dictionaries lack lives in three places: technical identifiers in
`cspell.json`'s `words` list; the competition's own coinages and proper nouns in
`cspell/hungarian-words.txt` (hand-curated, small); and the everyday agglutinated forms
`@cspell/dict-hu-hu` misses in `cspell/hungarian-hunspell-words.txt`, which no one
maintains by hand — `npm run spell-check:hu-triage` regenerates it from the same
globs, validating every word against real hunspell (needs
`sudo apt-get update && sudo apt-get install -y hunspell hunspell-hu`; the
update is not optional in a fresh container, a cloud session's included, which
has no package lists) and printing whatever hunspell rejects for a
human to fix or bless.
</details>

## Dependency updates

[`docs/DEPENDENCIES.md`](docs/DEPENDENCIES.md) is the authority: why pins are exact, what a
report row means, and the majors held back deliberately.

# Configuration you may want to change

`npm run setup` creates each of these from its committed `*.sample` twin, and
never overwrites one that already exists. The sample values run the stack locally
and are meaningless anywhere else. Whatever reads one takes the change at start:
vite does not pick up `.env` edits, and the docker stack reads `.env.docker` at
`up`.

| file | what reads it |
| --- | --- |
| `.env.docker` | the docker stack — bot and admin credentials, the postgres password |
| `apps/online-backend/.env` | the same settings for `npm run dev:server`, plus `DATABASE_URL` — which is all `teams:import:local` reads |
| `apps/offline-frontend/.env` | the S3 bucket the dry run's play data goes to |

Both backend samples also list, commented out, the problem editor's image
upload ([`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md#image-uploads)); unset, the
editor takes image URLs only. The backend's sample lists `TEACHER_ACCOUNTS` the same
way, for a developer: `on` turns on teachers' own competitions and their pages
at `/tanar`
([`apps/online-backend/src/teacher/README.md`](apps/online-backend/src/teacher/README.md)).
No docker stack reads it from `.env.docker`; only `npm run stack:teacher` turns
it on, for a teacher server built from the public repo's `main`
([`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md#a-teacher-server)).

The backend also reads `BOT_FAILURE`, which no sample sets: unset, the server
plays a random legal move for a bot whose strategy fails, and `stall` makes it
wait instead, for a test drive (docs/ARCHITECTURE.md says why).

Because setup never overwrites, a file you already have goes stale when its
sample gains a setting — so setup, and each `dev:*` script that runs it first,
names any setting the sample has that yours lacks.

<details><summary>Why it compares key names only, and what is not in the table</summary>

Your credentials and `DATABASE_URL` are *meant* to differ from the sample, so a
value diff would be noise on every run, and a check that never reads a value
cannot print one.

The accent colour and the interface language are deliberately not env vars: every
build of an app uses the same two values, so they are constants at the top of its
`src/App.tsx`. As env vars they were a gitignored copy of the sample, and a change
to the sample reached only whoever happened to delete their `.env` and re-run
`npm run setup` (#443).
</details>

## Error reporting

Nothing reports errors to a service. The backend's are in its log
(`docker compose logs backend`); a frontend's stay in the visitor's console.

## Usage tracking

The home page, `/jatekok/` and `/valto/` report visits to one website on the
self-hosted [umami](https://umami.durerinfo.hu), told apart by path. Each page
carries its own copy of the tracker tag.

Every tracked page says so in one line in its footer, beside the build's short
commit hash; the competition and the dry run say it on the login page only.

Umami records the device's *screen* by itself (Overview → Environment → More →
Screen). The tag's `onload` adds what layout work needs and the screen does not
say, as session data under Sessions → Properties: `viewport`, the browser
window in CSS pixels; `pixelRatio`, which browser zoom and the system's display
scaling both move; and `pointer`, `coarse` for a touch screen. A session keeps
the values its latest page load sent.

The competition, `verseny.durerinfo.hu`, reports to a website of its own, from
`apps/online-frontend/src/tracking.ts` rather than a tag: a pageview per load,
never from an admin page, the same session data plus the team's `language` and
its competition's `category` and `year` (none for a practice set), and the events `login`, `relay-started`,
`relay-finished`, `strategy-started` and `strategy-finished`, the last two with
`points`. Starts and ends are sent only by the browser that started the match,
so each counts once per team. `connection-lost` (the board's alert showed) and
`crash` (the error screen showed, with the error's message) carry the team's
`page`. Nothing names a team.

# Competition secrecy

A new competition's game must stay secret until after the competition, which is
why each year has a private synced repo.


When the year's repo is created:

- **Set the two secrets**, on the *public* repository, which is where `sync.yml`
  runs: `PRIVATE_REPO_NAME` is the mirror's `owner/repo`, and `PRIVATE_PAT` is a
  fine-grained token scoped to that one repository with **Contents: Read and write** and Workflows permissions.
- **Decide about Actions.**: Actions minutes are metered on a private repository

The sync workflow can be used locally with:

```bash
SYNC_SOURCE=/tmp/public.git SYNC_TARGET=/tmp/private.git REF=sync-test \
  node scripts/sync-mirror.mjs
```

# Adding a competition

A competition is what a join code is valid for: a relay, a strategy game or
both, the languages it is held in, and when its matches may start. Its edition,
round and category are metadata, shown and never acted on, so two competitions
may share a category, and a practice set has none. `CompetitionConfig` in
`competition.ts` (`packages/schemas`) is the model, with every field explained.

Competitions and their problems live in code, one bank per file under
`packages/problem-bank/banks/`, or in the database's `Competitions` and
`Problems` tables, which the server serves beside them; for an id in both, the
database's copy is served. One made on the admin page (§ *Admin*) is in the
database from its save, with no deploy. What follows is the code's way;
`edition-20-online.ts` is the one to copy for a round of the Dürer,
`reference.ts` for anything else.

1. **Ids.** `npm run new-id -- <slug>` prints one for each slug: ten random
   characters, `--`, then the slug, such as `mkhi1nnoim--20-online-c`. An id
   never changes once something refers to it, slug included, and a problem
   shared between relays is written once, under one id.
2. **The bank.** `competitions` maps each id to its config and `problems` each
   problem id to its answer and its content per language. A relay lists its
   problems by id, with each one's points in this relay. A strategy game is
   named by its game id in the game package's registries (README § *Creating a
   new game*).
3. **Register it** in `all.ts`, which the live round's server serves. The
   server validates every competition at start, and refuses to start on an
   invalid one; the problem bank's suite runs the same validation, so CI fails
   first.
4. **Where else it goes.** The dry run rehearses the round its
   `rehearsed-round.ts` names, with test teams in `teamData.ts` (for a round
   made on the admin page, § *In the database, and back into code* says how); its
   `/minta-verseny/` build serves `reference.ts`, with `reference-teams.ts`. The relay
   practice site serves the banks `practice-sets.ts` names, which must be
   released.
5. **Import the teams** with the competition's id, or its name such as
   `20 online C`, in the team list's `Competition` column (README § *Admin*).

This year's competitions are added in the year's private repo until the round
is over, as its game is (§ *Competition secrecy*).

## In the database, and back into code

**Which goes where.** Code holds whatever outlives a round: the practice sets,
and every round once it is over. The relay practice site serves banks only.
The database holds what one server needs for a while: a round being prepared
or held there, or one set up to try something. It is wiped after a
competition, and the competitions and problems in it go too, unless they are
exported first.

**Exporting.** Export the database from the **Import/export** tab, or let
`scripts/admin.py` do it (§ *Admin*). The JSON file, a *bundle*, carries every
competition and problem the database holds, as stored: one the rules have
since come to refuse is in it too, to be mended before it is imported again.
A relay that reuses a problem held in code refers to it, as every server's
code holds it too. It is always the whole database, but for a copy identical
to the code's of an id the code holds too: every server's code holds that one.

**Moving one between servers.** Export it, then import it in the other
server's **Import/export** tab. The import is a dry run first, whose review
says what it creates, what it leaves as it is, as the server already holds it
the same way, and what it overwrites, with the stored copy beside the
bundle's and a warning where teams have started; it also takes each
competition's start window for this server, which the file's usually is not.
Save writes all of the bundle or none of it. So a changed copy imports over
the one before it, and a bundle imported twice changes nothing. It refuses an
id the code holds: a database copy that differs from the code's moves only
once the code's is changed to match, or its own is deleted.

**From a finished round to a practice set:**

1. **Export** the database.
2. **Make the bank:**
   `npm run bank:from-bundle -- <bundle.json> <bank-name> <competition id>...`
   writes `packages/problem-bank/banks/<bank-name>.ts` with the round's
   competitions and the bundle's problems their relays use, leaving out the
   rest, such as a try-out's. Name all of a round's competitions in one run:
   a problem their relays share goes into the one bank. Named no competition,
   it lists those the bundle holds. Replace the file's `TODO` comment with
   which round it is, as the other banks say.
3. **Register it** in `all.ts`, and in `practice-sets.ts` to list it on the
   relay practice site, with the lines the script prints, then run
   `npm run check`. The script checks none of the rules, so this is where a
   bank they refuse is caught: a stored competition they have come to refuse,
   since the export does not check it either, or an id another bank holds.
4. **Commit it** to the public repo once the round is over (§ *Competition
   secrecy*); before then, to the year's private one.
5. **The database need not be wiped** before that build reaches the server.
   For an id both hold, the database's copy is the one served, to every relay
   using a problem, those of competitions in code included; the practice
   sites serve the code's. The server logs each such id at start, warns of
   one whose copy differs from the code's, such as one fixed on the admin page
   after the export, and the **Versenyek** tab marks such a competition
   *adatbázis, a kód helyett*. Carry such a fix into the bank; the code's copy
   is served again once the database's is deleted (#823).

**Into the dry run.** The dry run has no server, so it serves the database's
round only from a bank, built in: to rehearse the round, or to have it at
hand should the live server fail.

1. **Export** the database and **make the bank** of the round's competitions,
   as steps 1 and 2 above.
2. **Point the dry run at it:** `rehearsed-round.ts` lists the bank in
   `rehearsedRoundBanks`, beside the bank of every problem its relays reuse
   from code, which the bundle does not carry; `teamData.ts` gives each of the
   round's competitions a test team. `npm run check` fails on a test team's
   relay that names a problem none of the listed banks holds. Registering the
   bank in `all.ts` is not needed for this; step 5 above says what doing so
   changes on the server.
3. **Commit** to the year's private repo and deploy the dry run
   (docs/DEPLOYMENT.md). A round changed on the admin page afterwards is in
   the dry run only once this is done again.

# Debugging

`npm run dev:server` starts the backend with `--inspect`, so with it running the
`Attach to Backend` configuration in `.vscode/launch.json` attaches on port 9229
and breakpoints in `apps/online-backend/src` hold — it restarts the attachment
when tsdown rebuilds. The frontend is debugged in the browser's devtools, where
Vite's source maps show the original files. The `Debug Frontend` launch
configuration predates Vite (port 3000, webpack source-map paths) and does not
work until someone updates it.

# Creating a new game

This is a game for the **live competition** (boardgame.io). A game for the
strategy practice site is a different shape entirely — see
[`apps/strategy-practice/README.md`](apps/strategy-practice/README.md#adding-a-new-game),
and the `new-game` skill under that directory is the route.
[`AGENTS.md`](AGENTS.md) § *Creating a New Game* holds the rules that keep it
safe: why the bot must not reach the served bundle, and the by-hand check for
that before a competition.

1. One self-contained folder in `packages/game/src/games/strategy/<game-name>/`.
   The reference games, which the reference competitions play
   (`reference.ts`), are the examples: `sablon/` is the one to copy, the
   least a game needs, in two languages, with an opening the bot draws;
   `ketkupac/` adds a turn of two steps, named roles and a step description.
   `20ocde/` is a game a round was held with, whose bot plans its turn of two
   X's as a whole and names them one at a time. Each holds

   - `game.ts` — the boardgame.io game definition
   - `strategy.ts` — the server bot, plus any lookup tables it imports
   - `board.tsx` — the React component for the game board
   - `main.tsx` — the game description shown to players: the game's own rules
     only. The board wrapper ends every description with what all the games
     share, the choice of role and the two wins in a row (`strategy.rulesCommon`),
     so a description that says it too shows it twice
   - `client.tsx` — `strategyClient(gameId)`, the three above without the bot

   No `index.ts` barrel: the three files are registered separately, below, and a
   barrel re-exporting the bot next to the board would undo that. More files are
   fine — a bot can keep its lookup tables in a file beside it — but what the bot and
   the board *both* need goes in `game.ts`. ESLint enforces it: `game.ts`,
   `board.tsx`, `main.tsx` and `client.tsx` may import nothing from beside them
   but `./game`, `./board` and `./main`, so a helper they share with the bot
   fails `npm run lint`.

2. Register it in the three registries under
   `packages/game/src/games/strategy/`, one per package entry:
   `strategy-games.ts` (the game definition — `game/strategy`),
   `strategy-bots.ts` (`game/bot`) and `strategy-client.ts` (`game/client`).
   Each is keyed by the game id a competition names (`StrategyConfig.gameId`),
   one per game and variant, e.g. `20o-c`; `strategyGames` lists the ids and
   the languages each one's board and description exist in, and
   `strategyGameFolders` the folder whose `client.tsx` plays it.
   The server's `games.ts`, which lists each game beside its bot, imports
   `game/strategy` and `game/bot`; the offline dry run all three. The live client
   imports none: it loads one game's built `client.tsx` from the backend
   ([`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) § *The strategy games' gate*).

What each file provides — the names are the ones the registries import. The
game's shape is typed as `GameType` in `packages/game/src/common/types.ts`, and
`gameWrapper` (`gamewrapper.ts`) adds everything the files below do not mention:
the clock, the test/live choice, choosing who starts, tries and score.

- **`game.ts`** exports `MyGameWrapper(variant)`, returning
  - no `name`: the host names the match — the live round
    `strategyGameName(gameId)`, the offline dry run one per competition
  - `setup`, the game's own half of `G` only
  - `moves`: a move sets `G.winner` when it decides a sub-game and ends with
    `events.endTurn()`. Each live game also scores the sub-game in its move
    (#459); `recordWinner` (`packages/game/src/common/types.ts`) does both,
    and says when the match is won
  - `possibleMoves`, every legal move: what a strategy picks from, and boardgame.io's
    `ai.enumerate`
  - optionally `turn`, boardgame.io's turn hooks. Not for the end of time:
    `gameWrapper` refuses every team move past it, in every phase, and ends
    the match on the first one

  A move takes as many arguments as you give it: `moves.changeCoins(K, L)` for
  a "pick two values, then commit" turn.

  A turn of several moves gets undo for free (#765): `boardWrapper` offers
  taking back the team's last move, one a click, until the turn ends. It is
  boardgame.io's own undo, restoring `G`, so keep everything about a
  half-played turn there, as `20ocde/` keeps its first X in `xsThisTurn`.
- **`strategy.ts`** exports `strategyWrapper(variant)`, returning
  `(state, botID) => [args, moveName]`: the bot's next move. The bot is asked
  again while the turn is its own, so a turn of several moves is named one move
  at a time, from the state as it is — which may be halfway through the bot's
  own turn (`BotStrategy` in `botwrapper.ts`). In the `startNewGame` phase it answers
  with `startingPositionMove(position)` — the bot is the only source of the
  opening position, which may name the game's own keys only.
- **`board.tsx`** exports `MyBoard`, which takes boardgame.io's `BoardProps` and
  draws the board alone. The countdown, the test/live and role buttons, the
  status line and the end table come from `boardWrapper`
  (`packages/common-frontend/src/common/boardwrapper.tsx`).

  A board is played from the keyboard as well as the mouse (#709): teams find
  the arrows and Enter much faster than clicking. Make every move a `<button>`
  and spread `useBoardKeys({ active })` (`board-keys.ts`) on what holds them —
  the arrows then step between the enabled ones, a grid's with
  `columns`, and focus comes back to the board once the bot has moved, since
  its turn disables every button. A turn of two steps moves focus on to the
  second itself, as `ketkupac/` does.

  Consider also making the bot's last move easy to see (#714): teams ask what
  it just did. How depends on the game, so this is a judgement, not a rule.
  The move records what the bot did in `G` (`lastMachineMove`,
  `lastJudgeTake`), and the opening position clears it. A game that places
  marks can tint the bot's cells, as `20ocde/` does; that stays true for the
  rest of the game. A game that takes things away has nothing left to tint:
  the reference boards draw what the bot took, faded, beside what is left, with
  its `−N`, and only while `botMovedLast` (`types.ts`) holds, since after the
  team's own move the picture no longer adds up. Where no picture is clear,
  saying it in the control's `aria-label` still helps.
- **`main.tsx`** exports the rules text shown above the board: one element
  for every language, or `{ hu, en }` for a game in both, of which the board
  shows the page's.

A relay is not a new game but a problem list: a competition's relay in
`packages/problem-bank/banks/`, which the live round's judge reads (the
server hosts every registered competition's matches as `relay--<id>` and
`strategy--<id>`), the offline dry run reads through
`rehearsed-round.ts`, and the relay practice site
serves from the banks it names in
`apps/relay-practise-frontend/src/practice-sets.ts`. The same secrecy applies to an unreleased problem set as to a
game.

**A problem's figure drawn in TikZ** becomes an SVG in the gitignored
`scripts/figures/output/` with `npm run figure:svg -- <file.tex>...`, the files
anywhere, such as `~/Downloads/14V/feladatok/*_kep.tex`; with no file, it reads
TikZ pasted and ended with Ctrl-D. Docker is all it needs: the TeX is in an
image built from `scripts/figures/`, whose script says what it does with its
input.
