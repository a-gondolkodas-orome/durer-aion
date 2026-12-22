# Running a round from the admin page

## The admin pages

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

Whether the browser's password prompt appears for the admin pages' XHRs under
the `dev:online` proxy has not been walked, so check them against `stack:up`.

## Importing teams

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

## Start windows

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

## The scoring pull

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
[`COMPETITIONS.md`](COMPETITIONS.md) § *In the database, and back into code*), to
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
