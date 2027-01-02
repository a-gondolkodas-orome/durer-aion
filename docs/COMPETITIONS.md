# Adding a competition

A competition is what a join code is valid for: a relay, a strategy game or both, the
languages it is held in, and when its matches may start. Its edition, round and category
are only shown, so two competitions may share a category. `CompetitionConfig` in
`competition.ts` (`packages/schemas`) explains every field.

It can live in two places:

| | in the database | in code |
| --- | --- | --- |
| for | what one server needs for a while: a round being prepared or held, a try-out | what outlives a round: practice sets, and every round once it is over |
| made | on the admin page, with no deploy ([`ADMIN.md`](ADMIN.md#competitions-and-problems)) | as a *bank*, a file in `packages/problem-bank/banks/`; the steps below |
| served by | that server | every server, the dry run and the relay practice site, as registered |

The database is wiped after a competition, so [export it](#exporting) first.

### An id in both places

It comes about when a round is banked before the database is wiped, or when a
competition or problem held in code is changed on the admin page. Each id is looked up on its own, so a competition from code
may use a problem from the database. **The database's copy wins, whichever is newer**: a
deploy never undoes an organiser's fix, and a fix made only in code does not reach the teams.

| where | the copy served |
| --- | --- |
| a live server, both hold the id | the database's |
| a live server, once the database's is deleted or wiped | the code's, with no restart |
| a match already started | the one it started with |
| the relay practice site and the dry run | the code's, as last deployed |

An archived id is the exception: the code's copy is always the one served
([*The archive*](#the-archive)).

- **To see it:** the server logs each such id at start, and warns if the copies differ. The
  **Versenyek** tab marks a competition that differs *adatbázis, a kód helyett*. A
  competition's page and a problem's editor show how the two copies differ.
- **To serve the code's:** *Visszaállítás a kódból* on the same page deletes the database's
  copy. A competition's start window goes back to the code's with it.
- **To keep the database's:** carry it into the bank
  ([*Database edits, back into a bank*](#database-edits-back-into-a-bank)), and once that is deployed delete the
  copy, which would hide the code's later fixes.

### The archive

A bank in the archived list of `all.ts`, the second of `createRegistry`, is served from the code
alone. Its competitions and problems cannot be changed or deleted on the admin page, and the
server does not look for copies of them in its database. Teams can still be imported into an
archived competition and play it, and its start window can still be set.

- **To fix one,** change the bank and deploy, which the practice sites need anyway.
- **To use a problem of it changed,** replace it with a *Másolat* in the relay's editor.
- **Before archiving a bank,** see whether a server holds edits of it: the **Versenyek** tab and
  the log at start name them. Carry them [into the bank](#database-edits-back-into-a-bank) first,
  as archiving stops them being served. The server warns of any it still holds.
- An archived relay uses archived problems only; `npm test` and the server's start check it.

## In code

Copy `edition-20-online.ts` for a round of the Dürer, `reference.ts` for anything else.

1. **Ids.** `npm run new-id -- <slug>` prints one for each slug, such as
   `mkhi1nnoim--20-online-c`. An id, its slug included, never changes once something refers
   to it. A problem shared between relays is written once, under one id.
2. **The bank.** `competitions` maps each id to its config, and `problems` maps each
   problem's id to its answer and its content per language. A relay lists its problems by
   id, with their points in this relay. A strategy game is named by its game id
   ([`GAMES.md`](GAMES.md#2-the-registries)).
3. **Register it** in `all.ts` for the live server, which refuses to start on an invalid
   competition; `npm test` runs the same validation. To list a released one on the relay
   practice site, add it to `practice-sets.ts` too.
4. **Import the teams** with the competition's id or its name, such as `20 online C`
   ([`ADMIN.md`](ADMIN.md#importing-teams)).

Until the round is over, all of this happens in the year's private repo
([*Competition secrecy*](#competition-secrecy)).

## In the database, and back into code

### Exporting

Use the **Import/export** tab, or `scripts/admin.py` ([`ADMIN.md`](ADMIN.md#the-scoring-pull)).
The JSON file, a *bundle*, is always the whole database, as stored. It leaves out only what
is identical to the code's copy of the same id. A relay that reuses a problem held in code
refers to it by id.

The export does not validate: a competition the rules have come to refuse is in it too, and
needs mending before it is imported again.

### Moving a competition between servers

Export it, then import it on the other server's **Import/export** tab. The import first
shows a review and writes nothing:

- what it creates, what it leaves alone because it is identical, and what it overwrites,
  with a warning where teams have started;
- each competition's start window, to set for this server.

Saving writes all of the bundle or none of it. Importing the same bundle twice changes nothing.

It refuses a bundle with any id the code holds. An exported one has such an id only where the
database's copy differs from the code's: change the code's to match, or delete the
database's copy, and export again.

### From a finished round to a practice set

If the round's bank is in code already, see
[*Database edits, back into a bank*](#database-edits-back-into-a-bank) instead of step 2.

1. **Export** the database.
2. **Make the bank:**

   ```bash
   npm run bank:from-bundle -- <bundle.json> <bank-name> <competition id>...
   ```

   It writes `packages/problem-bank/banks/<bank-name>.ts` with those competitions and the
   bundle's problems they use. Name all of a round's competitions in one run, so that a
   problem they share goes into the one bank; name none to list what the bundle holds. Replace the
   file's `TODO` comment with which round it is.
3. **Register it** in `all.ts`, and in `practice-sets.ts` for the relay practice site, with
   the lines the script prints. Then run `npm run check`, which is what catches a competition the
   rules refuse or an id another bank holds; the script checks neither.
4. **Commit it** to the public repo once the round is over; before then, to the year's
   private one.
5. **The database need not be wiped** before the deploy, but its copy is served until it
   is. If a problem was fixed on the admin page after the export, carry the fix into the bank.

### Database edits, back into a bank

A round written in code may be edited on the admin page before or after it is played. The
export then holds only what differs from the code, perhaps one problem without its
competition. To carry it into the bank that exists:

```bash
npm run bank:update -- <bundle.json> <bank-name> [<competition id>...]
```

- It writes anew each competition and problem that differs, and leaves the rest of the file
  as it is. A comment inside a rewritten one is lost. **Read the diff:** the database's copy
  wins, over a later fix in the code too.
- A problem new in one of the bank's relays is added. A new competition is, if you name it.
- It says what it left out: what another bank holds, which needs its own run, and what no
  bank holds.
- A problem no relay of the bank names any more stays in it, and is listed for you to remove.

Then run `npm run check`. Once it is deployed, delete the database's copies on the admin
page, or they hide the code's later fixes.

### A teacher's set, by its link

A set a teacher made on the teacher server can join the relay practice site unlisted: it
opens at `/valto/?set=<slug>`, the end of its id after `--`, and no selector offers it. It
is **unlisted, not private**: its problems and answers are in this public repo and in the
site's code. It outlives the teacher server, and later edits there do not reach it.

1. **Ask the teacher**, telling them the above, and read the set through: no personal data,
   nothing that may not be published, no competition still to be held with it.
2. **Download it** on the admin page, from the competition's own page: *Feladatsor
   letöltése*. The export of the whole database leaves teachers' competitions out.
3. **Make the bank** as in step 2 above, with that file. The images the teacher uploaded
   stay in their own folder in the bucket, which must then outlive their account.
4. **Register it** in `practice-sets.ts` alone, its id in `unlistedIds`, not in `all.ts`: no
   live round serves it. Two sets' slugs may not be the same; before the first deploy, a
   clashing id can be changed in the bank. Then run `npm run check`.
5. **Send the teacher the link** once it is deployed, and the images show.

### Into the dry run

The dry run has no server, so it can only serve a bank built into it. Do this to rehearse
the round, or to have it at hand should the live server fail.

1. **Export** the database and **make the bank**, as steps 1 and 2 above. It need not be
   registered in `all.ts`.
2. **Point the dry run at it.** List it in `rehearsedRoundBanks` (`round-banks.ts`),
   beside the bank of every problem its relays reuse from code, which the bundle does not
   carry. Give each competition a test team in `teamData.ts`. `npm run check` fails if a
   relay names a problem none of the listed banks holds.
3. **Commit** to the year's private repo and deploy the dry run
   ([`DEPLOYMENT.md`](DEPLOYMENT.md#deploying-the-dry-run-for-testers-in-the-years-private-repo)).
   Repeat all this after any later change on the admin page.

## Competition secrecy

A new competition's game and problems must stay secret until it is over. They are developed
and deployed from a private repo made for the year, never from this public one, and **nothing
about them may appear in a public commit.**

`sync.yml` carries the public code over: a push to a `sync-*` branch here is mirrored into
the private repo, never the other way. When the year's repo is created:

- Set two secrets on the **public** repository, where the workflow runs: `PRIVATE_REPO_NAME`
  is the mirror's `owner/repo`, and `PRIVATE_PAT` a fine-grained token for that one
  repository, with *Contents: Read and write* and *Workflows* permissions.
- Decide whether to run Actions there: their minutes are metered on a private repo.

To try the sync locally, between two repositories of your own:

```bash
SYNC_SOURCE=/tmp/public.git SYNC_TARGET=/tmp/private.git REF=sync-test \
  node scripts/sync-mirror.mjs
```

## Figures

A figure drawn in TikZ becomes an SVG in the gitignored `scripts/figures/output/`; docker
is all it needs:

```bash
npm run figure:svg -- <file.tex>...
```

With no file, it reads TikZ pasted in and ended with Ctrl-D.
