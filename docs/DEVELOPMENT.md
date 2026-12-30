# Developing

The [README](../README.md#getting-started) has the commands that get you started. This is
what to know after that.

You need the Node version in [`.nvmrc`](../.nvmrc); another 24.x will most likely work, but
CI runs exactly this one. Docker should work without `sudo`
([how](DEPLOYMENT.md#1-install-docker)). Never use `sudo npm run …`: it leaves root-owned
files in `node_modules`.

After switching to another branch, run `npm ci` if it changed `package-lock.json`. No script
installs for you.

## Which setup to use

| you are changing | use |
| --- | --- |
| a practice site or the dry run | its own `dev:*` script ([*The other sites*](#the-other-sites)) |
| game logic, a board, a backend route | [without docker](#without-docker): everything reloads as you edit |
| nginx, routing, the socket transport, the session cookie, the built bundle, the admin pages | [the docker stack](#the-docker-stack), the only one with nginx |

Only one of the last two runs at a time, since the postgres of each binds port 5432.

### Without docker

Only the database is in a container. Three terminals:

```bash
npm run db:up       # postgres; its data survives stopping it
npm run dev:server  # backend on :8000
npm run dev:online  # frontend on :5173
```

Then, once, `npm run teams:import:local`, and open `http://localhost:5173`. Vite proxies the
backend's routes in nginx's place; `apps/online-frontend/vite.config.ts` and `nginx.conf`
carry the same map.

To start the database over, stop it and run `docker volume rm durer-aion-dev-db`.

### The docker stack

`npm run stack:up` starts nginx, the backend and postgres in the background, and fails if
they do not come up.

- **The backend reloads** as you edit it or the packages. Run `stack:up` again after
  changing routes, Koa hooks or the backend's dependencies.
- **The frontend does not.** Run `npx turbo build --filter=online-frontend`, then reload the page.
- **The data survives** `npm run stack:down`; `npm run stack:down -- --volumes` wipes it.
- **The database**: `npm run stack:psql`, or any client on `localhost:5432`, user `postgres`,
  password `POSTGRESQL_PASSWORD` from `.env.docker`. Table names are capitalised, so quote
  them: `select * from "Teams";`
- **The test teams** and their join codes are in [`ADMIN.md`](ADMIN.md#start-windows).

When something is wrong:

- `npm run stack:ps` says which services are up, and `npm run stack:logs` why one is not.
- Port 80 is taken: `WEB_PORT=8080 npm run stack:up`.
- `network <id> does not exist`: `npm run stack:down` and retry, then restart docker.
- In a Codespace, take the address from VS Code's **Ports** panel.

### The production stack

`npm run stack:prod` runs what a deployed instance runs: the server compiled into the image,
no reloading, and postgres closed to the host. Try it before a competition, and before
merging a change to the `Dockerfile`, nginx or the routes. It does not create the env files;
`npm run setup` does. [`DEPLOYMENT.md`](DEPLOYMENT.md) is the walkthrough for a real server.

## Changing the database

The backend creates a missing table from its model as it starts, but changes an existing one
only by a *migration*. A new table needs none. For any other change to a model's columns or
constraints:

1. Change the model.
2. Add the SQL that does the same to an existing table, last in `migrations.ts`, named by
   the date and what it does. Make it harmless to run twice (`ADD COLUMN IF NOT EXISTS`):
   a crash at the wrong moment repeats it. For a teacher table, write
   `ALTER TABLE IF EXISTS`: a server without teacher accounts has none.
3. Run `npm test`. A suite brings the oldest schema up to date and compares it with a fresh
   one, so it fails on a changed model with no migration.

Your data is migrated at the backend's next start. **Never edit a merged migration**: a
database that has had it does not run it again.

There are no down migrations. After switching to an older branch, a column it does not know
does no harm if it may be empty. So rename or remove a column in two releases: first add the
new one and use it, then drop the old.

## The other sites

None needs a backend or a database; they keep their state in localStorage.

| site | run it | notes |
| --- | --- | --- |
| strategy practice, `/jatekok/` | `npm run dev:strategy-practice` | on port 8012; the others are on 5173. [Its own docs](../apps/strategy-practice/README.md) |
| relay practice, `/valto/` | `npm run dev:relay-practice` | |
| the dry run, `/proba-verseny/` | `npm run dev:offline` | plays against the bot in the browser. With `VITE_BACKUP_*` set it is the backup round's page ([`DEPLOYMENT.md`](DEPLOYMENT.md#the-backup-rounds-endpoint)) |
| the reference dry run, `/minta-verseny/` | `VITE_DRY_RUN_ROUND=reference npm run dev:offline` | the same app over the reference competitions, for developers; log in with `900-0000-000` (full round), `901-` and `902-` (strategy only) or `903-` (relay only) |

A push to `main` publishes all of them, with a home page, to gyakorlo.durerinfo.hu. **There is
no staging step**, so before merging a change to one of these apps, build and look at the same
artifact:

```bash
npm run site:build   # into site/
npm run site:serve   # on http://localhost:4321
npm run site:smoke   # opens each app in Chromium and fails on what does not load
```

It cannot show how GitHub Pages serves a 404. To match CI's clean Node as well:

```bash
docker run -v "$PWD":/w -w /w node:$(cat .nvmrc) npm run site:build
```

## The checks CI runs

`npm run check` runs the first six, cheapest first, in two or three minutes.

| command | what it checks |
| --- | --- |
| `npm run i18n:check` | [translations](#translations) |
| `npm run spell-check` | [spelling](#spelling), English and Hungarian |
| `npm run build` | |
| `npm test` | CI runs it in two halves, `test-1` and `test-2` |
| `npm run typecheck` | |
| `npm run lint` | code and [formatting](#formatting); `npm run lint:fix` fixes most of it |
| `npm run stack:build` | the docker images; needs docker |
| `npm run site:build && npm run site:smoke` | the Pages site; needs Playwright's Chromium |

For one workspace, `npm run lint --workspace=<name>`.

The packages have no build, so a type error in one also shows up in every workspace that
imports it. Fix the one that names a file under `packages/` first.

### Formatting

ESLint is the formatter, not prettier. `.vscode/settings.json` applies the fixes on save.
The shared rules, in `eslint.stylistic.mjs`, never move code between lines, since layout here
is often deliberate; that file says which rules are in and why.

### Translations

`npm run i18n:check` compares the English and Hungarian files in
`packages/common-frontend/public/locales` and `apps/strategy-practice/src/locales`, and looks
for keys that are unused or undefined. So that it can follow them:

- **Write keys as literals**, in `t('…')` or `i18nKey="…"`, either in a
  `useTranslation('<namespace>')` scope or as `namespace:key`.
- **Name a key picked at run time in a comment**, which counts as a use:
  ```tsx
  // t('disclaimer.interfaceDescriptionOfflineMode'), t('disclaimer.interfaceDescription')
  <Trans i18nKey={isOffline ? 'disclaimer.interfaceDescriptionOfflineMode' : 'disclaimer.interfaceDescription'} />
  ```
- **Keep the same placeholders and tags in both languages.** A word that differs by language
  is two keys: `cond ? t('times.twice') : t('times.once')`.
- **Pass tags with attributes through `components`:**
  ```tsx
  <Trans t={t} i18nKey="intro" components={{ durerinfo: <a href="https://durerinfo.hu" /> }} />
  // "intro": "… a <durerinfo>Dürer Versenyen</durerinfo> szerepeltek."
  ```
  Bare `<br/>`, `<strong>`, `<i>` and `<p>` need none, nor `<b>`, `<em>` and `<code>` in
  strategy practice. Text with a literal `<` uses `t()`, not `<Trans>`.
- **Add a new locale folder in three places:** `i18n:check` and `spell-check` in
  `package.json`, and `i18n-ally.localesPaths` in `.vscode/settings.json`.

Text typed straight into JSX is caught by `npm run lint` (`eslint.i18n.mjs`). The admin page
is exempt, being Hungarian on purpose.

**What only a review catches:**

- a missing or wrong English plural form (`key_one` / `key_other` with `count`; Hungarian
  keeps the bare `key`);
- hard-coded text in an attribute of an SVG element or `<a>`, such as a board cell's
  screen-reader label; in JSX passed through an attribute other than a label
  (`fallback={<p>…</p>}`); in a props object (`inputProps={{ 'aria-label': … }}`); or in a
  variable named in capitals;
- an unused key in strategy practice's `catalog`, though `gameList.test.ts` covers that file.

### Spelling

The check reads all source, docs and translations, past problem texts included. The VS Code
Code Spell Checker extension uses the same config. A correct word it does not know goes in:

| kind of word | where |
| --- | --- |
| technical identifier | `words` in `cspell.json` |
| the competition's own coinage, a proper noun | `cspell/hungarian-words.txt` |
| everyday Hungarian, in an inflected form | run `npm run spell-check:hu-triage`, which regenerates `cspell/hungarian-hunspell-words.txt` and prints what hunspell rejects |

The last needs hunspell:

```bash
sudo apt-get update && sudo apt-get install -y hunspell hunspell-hu
```

## Configuration you may want to change

`npm run setup` creates each of these from its committed `*.sample` twin, with values that
only suit a local run. It never overwrites a file you have, but names any setting the sample
has gained since. `stack:up` and the `dev:*` scripts run it first, except
`dev:strategy-practice`, which needs none. Restart whatever reads a file after changing it.

| file | what reads it |
| --- | --- |
| `.env.docker` | the docker stack: bot and admin credentials, the postgres password |
| `apps/online-backend/.env` | `npm run dev:server`, for the same settings and `DATABASE_URL`, which `teams:import:local` reads too |
| `apps/offline-frontend/.env` | the dry run: the backup endpoint's addresses, empty except for the backup page |

Optional, and commented out in the samples:

- the problem editor's image upload ([`DEPLOYMENT.md`](DEPLOYMENT.md#image-uploads));
- `TEACHER_ACCOUNTS=on`, in the backend's file only: teachers' own competitions, at `/tanar`
  ([its README](../apps/online-backend/src/teacher/README.md)). No docker stack reads it from
  `.env.docker`; a teacher server is `npm run stack:teacher`
  ([`DEPLOYMENT.md`](DEPLOYMENT.md#a-teacher-server)). Its login page, which speaks of the
  participant's teacher, is a build setting: `VITE_TEACHER_SERVER=on npm run dev:online`.

`BOT_FAILURE=stall`, in no sample, makes a match wait when the bot's strategy fails, instead
of playing a random legal move for it ([`ARCHITECTURE.md`](ARCHITECTURE.md#how-the-bot-gets-its-turn)).

The accent colour and the interface language are constants at the top of each app's
`src/App.tsx`, not settings.

## Debugging

- **Backend:** with `npm run dev:server` running, VS Code's `Attach to Backend` configuration
  attaches on port 9229, and stays attached across rebuilds.
- **Frontend:** use the browser's devtools; source maps show the original files. The
  `Debug Frontend` launch configuration predates Vite and does not work.
