# Teacher accounts

Teachers run competitions of their own on a server of their own (#573): an
organiser issues each one a link, and the link logs the teacher in. The
decisions are on #573; this folder is the backend of it, and
`packages/common-frontend/src/client/teacher/` the pages: the teacher's own at
`/tanar`, which reuse the admin page's editors (`admin-area.ts`), the
organisers' Tanárok tab, and the page a practice link opens,
`/gyakorlo/<token>`. Teachers have no background in the Dürer, so their pages explain
themselves (#967): what the code calls a competition is a *feladatsor* there, which the
teacher shares as *gyakorlás*, the link that needs nothing more and is offered first, or
as a *verseny*, whose participants each get a join code (`SharingSection.tsx`). Their
editor sets no start window, and removes one stored earlier, though the server still
takes one. An organiser takes a teacher's set to the relay practice site
by docs/COMPETITIONS.md § *A teacher's set, by its link*.

**Only a server built from the public repo's `main` turns this on**, with
`TEACHER_ACCOUNTS=on`. Everything in that build's code is already public, so
nothing here hides an unreleased game or problem from teachers: the build does.
`npm run stack:teacher` is the one way a stack sets it, and refuses a checkout
of any other repo (docs/DEPLOYMENT.md § *A teacher server*); the live competition's
server, built from the year's private repo, leaves it unset. A developer sets
it in this package's `.env`.

## What is here

- `model.ts` — the `Teachers` and `TeacherPracticeLinks` tables, created by
  the module itself, and `teacherAuthor`, the `createdBy` a teacher's rows carry.
  A teacher is a name and the day they last opened their pages; contact
  details are deliberately not stored, so the organisers keep their own list
- `session.ts` — the link's token, its hash and the session cookie
- `routes.ts` — the switch, the organisers' `/team/admin/teachers` routes
  (issue, rotate, revoke) and the teacher's own `/teacher` ones (login,
  logout, `me`), which `nginx.conf` and the dev server's proxy send to the
  backend.
  `swagger.yaml` documents the core router's routes only, so these are
  described here and in `routes.ts`; their error codes are in its list,
  since every code is
- `editing.ts` — the teacher's competitions, problems and images under `/teacher`:
  listed, opened, created, changed and deleted as the admin page's are, the
  relay editor's picker, `POST /teacher/problems` for a problem in no relay
  yet, `POST /teacher/problems/own` for the copy a teacher
  uses an organiser's problem as, and the per-teacher limits. A teacher's
  competition is a Hungarian relay of the Egyéb kind: never a Dürer round, and
  never one with a strategy game, an advancing score or a finish message
  (`teacherCompetitionErrors`). Who may change
  and name what is the core's (`mayChange`, `ownProblemFor`); these routes
  only say who the writer is. `/teacher/images` is the organisers' image
  upload into the teachers' folder, recorded as the teacher's and within a daily limit of their own, on a server with
  uploads (docs/DEPLOYMENT.md § *Image uploads*)
- `teams.ts` — the teacher's teams under `/teacher/teams`: the organisers'
  team import (`PUT /teacher/teams/import`), into the teacher's own
  competitions alone, reading only the name and the competition, so a new
  team's ID, join code and credentials are the server's, and at most 10,000
  teams per teacher; the list, with join codes and
  without the match credentials. A team lives three months after its last use,
  the row's `updatedAt`, which a re-import moves too (#961): the import first deletes every teacher's expired teams, with their
  matches (`purgeExpiredTeams` in `purge.ts`), which caps the join codes a
  guesser faces (`rate_limit.ts`) with no timer to run, and the list leaves
  out the teacher's own that are expired but not yet deleted. A competition's
  delete purges first too, so no team the list leaves out refuses it
- `practice.ts` — practice links: `/teacher/competitions/<id>/practice-link`
  shows, turns on (`PUT`) and off (`DELETE`) the link of a competition of the
  teacher's, and `GET /teacher/practice/<token>` serves the relay to whoever
  has it, with no login, for the browser to judge. **It carries the
  answers**, so practice belongs on after a set is used as a competition. A
  link turned off, or whose teacher is revoked, opens nothing
- `purge.ts` — removes what teachers wrote: their competitions with the
  windows set for them and their practice links, the teams imported into those
  and their matches, their problems, and the teacher's row, or with `--all`
  every teacher's rows and the module's tables. All or nothing, and only once every teacher it removes is
  revoked. `purge_cli.ts` runs it, as its own bundle entry,
  `dist/teacher_purge.js`, which `npm run teacher:purge` runs in the backend's
  container; `--dry-run` lists what it would remove:

  ```bash
  npm run teacher:purge -- <teacher id> --dry-run
  ```

  `npm run teacher:purge -- --all --dry-run` lists every teacher with their
  id, which the Tanárok tab does not show. Their images stay in the bucket, since no
  server key may delete there: the purge names those only they uploaded, to delete in the
  S3 console only once no set on the relay practice site uses them

## Deleting it

The module is built to be removed whole. Nothing outside it imports it but
`server.ts` (ESLint's `no-restricted-imports`, `eslint.config.mjs`).

1. Revoke every teacher on the Tanárok tab, then remove their rows and the
   module's tables with `npm run teacher:purge -- --all`, before the code
   that can run it goes.
2. Delete this folder, its import and its two lines in `server.ts`, its
   `teacher_purge` entry in `tsdown.config.mts`, and the `teacher:purge`
   script in the root `package.json`.
3. Delete the frontend's side: the `teacher/` folder beside `components/` in
   `packages/common-frontend`, its three lines in `Admin.tsx` and its lazy
   import in `Main.tsx`, `teacher-repository.ts` and its provider in the online
   app's `App.tsx`, `PracticeApp.tsx` with its test, its branch in `index.tsx`,
   its line in `tracking.ts` and its block in `eslint.config.mjs`, the
   `beforeSettings` and `afterSettings` of `CompetitionPage.tsx`, the two `teacher/` exports in
   `client/index.ts`, and the `TeacherClientRepository` and the teacher methods
   of `AdminClientRepository` in `api-repository-interface.ts`.
4. Delete the `/teacher/` proxy entries in `nginx.conf` and
   `apps/online-frontend/vite.config.ts`; `docker-compose.teacher.yml`,
   `scripts/teacher-stack.mjs` and its test, and the `stack:teacher` script;
   `TEACHER_ACCOUNTS` in the backend's `.env.sample` and `turbo.json`;
   `VITE_TEACHER_SERVER` in the root's `turbo.json`, `App.tsx` and
   `vite-env.d.ts`, with the `teacherServer` it sets in `Main.tsx`, `Login.tsx`
   and `competition-heading.ts` and their texts; and
   DEPLOYMENT.md § *A teacher server*.
5. Delete the `TEACHER_*`, `UNKNOWN_TEACHER_LINK` and
   `UNKNOWN_PRACTICE_LINK` codes from `api-error.ts`, `i18n-error.ts` and
   `swagger.yaml`, and from
   `eslint.config.mjs` the `teacher` pattern and the teacher pages' line among
   the Hungarian-only files.
