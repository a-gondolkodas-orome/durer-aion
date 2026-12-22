# Adding a competition

A competition is what a join code is valid for: a relay, a strategy game or
both, the languages it is held in, and when its matches may start. Its edition,
round and category are metadata, shown and never acted on, so two competitions
may share a category, and a practice set has none. `CompetitionConfig` in
`competition.ts` (`packages/schemas`) is the model, with every field explained.

Competitions and their problems live in code, one bank per file under
`packages/problem-bank/banks/`, or in the database's `Competitions` and
`Problems` tables, which the server serves beside them; for an id in both, the
database's copy is served. One made on the admin page ([`ADMIN.md`](ADMIN.md)) is in the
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
   named by its game id in the game package's registries ([`GAMES.md`](GAMES.md)).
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
   `20 online C`, in the team list's `Competition` column ([`ADMIN.md`](ADMIN.md) § *Importing teams*).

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
`scripts/admin.py` do it ([`ADMIN.md`](ADMIN.md)). The JSON file, a *bundle*, carries every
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

## Competition secrecy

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

## Figures

**A problem's figure drawn in TikZ** becomes an SVG in the gitignored
`scripts/figures/output/` with `npm run figure:svg -- <file.tex>...`, the files
anywhere, such as `~/Downloads/14V/feladatok/*_kep.tex`; with no file, it reads
TikZ pasted and ended with Ctrl-D. Docker is all it needs: the TeX is in an
image built from `scripts/figures/`, whose script says what it does with its
input.
