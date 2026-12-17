# Teacher accounts

Teachers run competitions of their own on a server of their own (#573): an
organiser issues each one a link, and the link logs the teacher in. The
decisions are on #573; this folder is the backend of it, and
`packages/common-frontend/src/client/teacher/` the pages: the teacher's own at
`/tanar`, which reuse the admin page's editors (`admin-area.ts`), and the
organisers' Tanárok tab.

**Only a server built from the public repo's `main` turns this on**, with
`TEACHER_ACCOUNTS=on`. Everything in that build's code is already public, so
nothing here hides an unreleased game or problem from teachers: the build does.
The live competition's server, built from the year's private repo, leaves it
unset.

## What is here

- `model.ts` — the `Teachers` table, created by the module itself, and
  `teacherAuthor`, the `createdBy` a teacher's rows carry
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
  relay editor's picker, `POST /teacher/problems/own` for the copy a teacher
  uses an organiser's problem as, and the per-teacher limits. A teacher's
  competition is a Hungarian relay of the Egyéb kind: never a Dürer round, and
  never one with a strategy game, an advancing score or a finish message
  (`teacherCompetitionErrors`). Who may change
  and name what is the core's (`mayChange`, `ownProblemFor`); these routes
  only say who the writer is. `/teacher/images` is the organisers' image
  upload with the teacher's own folder and daily limit, on a server with
  uploads (docs/DEPLOYMENT.md § *Image uploads*)

## Deleting it

The module is built to be removed whole. Nothing outside it imports it but
`server.ts` (ESLint's `no-restricted-imports`, `eslint.config.mjs`).

1. Delete this folder.
2. Delete its import and its two lines in `server.ts`.
3. Delete the frontend's side: the `teacher/` folder beside `components/` in
   `packages/common-frontend`, its two lines in `Admin.tsx` and its lazy
   import in `Main.tsx`, `teacher-repository.ts` and its provider in the online
   app's `App.tsx`, and the `TeacherClientRepository` and the teacher methods of
   `AdminClientRepository` in `api-repository-interface.ts`.
4. Delete the `/teacher/` proxy entries in `nginx.conf` and
   `apps/online-frontend/vite.config.ts`, and `TEACHER_ACCOUNTS` from the
   backend's environment in `docker-compose.yml`.
5. Delete the `TEACHER_*` and `UNKNOWN_TEACHER_LINK` codes from
   `api-error.ts`, `i18n-error.ts` and `swagger.yaml`, and from
   `eslint.config.mjs` the `teacher` pattern and the teacher pages' line among
   the Hungarian-only files.
6. Drop the `Teachers` table, once the rows teachers wrote, whose `createdBy`
   starts with `teacher:`, are gone too.
