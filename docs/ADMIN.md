# Running a round from the admin page

The admin pages are at `/admin` (`http://localhost/admin` on the local stack), user `admin`,
password `ADMIN_CREDENTIALS` from `.env.docker`. They are in Hungarian.

| page | what it is |
| --- | --- |
| `/admin` | the teams, the **Versenyek** tab (competitions) and the **Import/export** tab |
| `/admin/<teamId>` | one team |
| `/admin/competition/<competitionId>` | one competition, with its relay's problems and answers |
| `/admin/competition/new` | a new competition |

## Competitions and problems

**+ Új verseny** on the **Versenyek** tab opens an empty draft. The id's slug follows the
edition, round and category while its field is empty, and saving fixes it. Practice sets and
others of the `other` kind are listed only with **Egyéb versenyek mutatása** ticked.

A competition held in the database can have its relay's problems added, removed, reordered
and re-pointed on its edit page, until one of its teams starts. There are three ways to add
a problem:

- **a new one**, written with the competition when it is saved;
- **+ Meglévő feladat** picks one the database already holds, by reference: a later fix to
  it reaches every relay that uses it;
- **Másolat** replaces a shared problem with a copy, in this relay only.

Each problem on a competition's page opens its editor. A fix reaches every relay using the
problem, in matches started after it. The answer can no longer change once a team of any of
those competitions has started. A problem held in code changes only with a deploy.

[`COMPETITIONS.md`](COMPETITIONS.md) covers competitions held in code, and moving them
between servers.

## Importing teams

Upload the list on the **Import/export** tab, or run the import on the server
([`DEPLOYMENT.md`](DEPLOYMENT.md#7-import-the-teams)); `npm run teams:import` loads the test
teams into the local stack, and writes them with their codes to `scripts/test.tsv.export`. One file can hold every competition of a round.

The first line is a header; columns come in any order, and unknown ones are ignored. Case
and accents do not matter (`nev` is `Név`), and the English names, in brackets, work too; an
export writes the Hungarian ones.

| column | required | what it holds |
| --- | --- | --- |
| `Név` (`Teamname`) | yes | unique within its competition |
| `Verseny` (`Competition`) | yes | a name such as `20 online C`, or the competition's id; the **Versenyek** tab lists what to write |
| `Email` | | |
| `Indítás ettől`, `Indítás eddig` (`Opens At`, `Closes At`) | | the team's own [start window](#start-windows) |
| `Egyéb` (`Other`) | | notes; the admin page's resets write here too |
| `ID`, `Belépőkód` (`Login Code`), `Credentials` | | generated when left out |

A file without a proper header is refused whole. A row with an unknown competition fails on
its own, and the rest go in.

**Importing again.** A row whose team is already in its competition updates that team, so
the same list can be corrected or extended and imported again:

- `Email`, `Indítás ettől` and `Indítás eddig` are overwritten, and **a blank cell clears
  them**.
- A column the file leaves out is left as it is; the two window columns count as one.
- `Egyéb` is never overwritten.
- A row whose `ID`, `Belépőkód` or `Credentials` is not that team's fails.

**File format.** From a spreadsheet, **save as CSV**. An `.xlsx` is refused, and a
spreadsheet's tab-delimited save ("Unicode text") puts quotes around some cells that would
become part of the text; the import warns of those by line.

- CSV may be separated by semicolons or commas. Tab-separated text is read as it is, quotes
  included, which is how an export comes back unchanged.
- UTF-8, UTF-16 and Windows-1250 (Hungarian Excel's plain CSV) all work. Do not join files
  of different encodings: accents get garbled, with a warning naming the line.

**Exporting.** The same tab downloads every team with its join code, in the import's format,
tab-separated. This is the one download with login secrets in it: the codes, and the `ID`s, since a team's
ID is its session cookie's value. The team list's own CSV has neither.

## Start windows

A start window says when a team may *start* a match; a match started inside it runs its
full time. It is judged by the server's clock.

1. The **team's own** window wins: `Indítás ettől` and `Indítás eddig` in the import, in
   ISO 8601 with an offset, such as `2026-11-20T15:00+01:00`. `Indítás eddig` is optional.
2. Otherwise the **competition's**, set on its edit page, which the window column of the
   **Versenyek** tab links to. For a competition held in code, the page stores a window that
   replaces the code's; setting the code's window again removes it.
3. With **neither, a team can start at any time.**

Give a testing code a wide window, such as 2001 to 2099, and a team writing the round late
its own day.

The test teams in `scripts/test.tsv` cover the cases:

| join code | competition (`reference.ts`) | start window |
| --- | --- | --- |
| `000-0000-000` | full round | none |
| `001-0000-000`, `002-0000-000` | strategy game only | none |
| `003-0000-000` | relay only | none |
| `006-0000-000` | strategy game only | not open yet |
| `007-0000-000` | relay only | closed |
| `008-0000-000` | full round | open |

## The scoring pull

After the competition, `scripts/admin.py` downloads the results. Run it on your own machine,
from a checkout, against the production site; it needs Python packages the server does not
carry. It asks for the admin password.

On macOS or Linux:

```bash
python3 -m venv .venv
.venv/bin/pip install -r scripts/requirements.txt
DURER_BASE_URL=https://verseny.durerinfo.hu .venv/bin/python scripts/admin.py
```

On Windows, in PowerShell:

```powershell
py -m venv .venv
.venv\Scripts\pip install -r scripts\requirements.txt
$env:DURER_BASE_URL = 'https://verseny.durerinfo.hu'; .venv\Scripts\python scripts\admin.py
```

It writes to `scripts/admin-output/`:

| file | what it is |
| --- | --- |
| `durer-results-<year>-<competition id>.tsv` | the results, one file per competition |
| `match_data_*.json` | the match data |
| `durer-competitions-<UTC date and time>.json` | every competition and problem in the database ([`COMPETITIONS.md`](COMPETITIONS.md#exporting)) |

| variable | what it sets |
| --- | --- |
| `DURER_BASE_URL` | the server; by default `http://localhost:8000`, right for `dev:server`. For the docker stack it is `http://localhost` |
| `DURER_ADMIN_PASSWORD` | the password, instead of the prompt |
| `DURER_COMPETITIONS` | the ids of the competitions whose results to export, separated by commas; by default all |

## Usage tracking

Visits are counted by the self-hosted [umami](https://umami.durerinfo.hu). Nothing in it
names a team, and every tracked site says so: the practice sites in the footer, the
competition on its login page.

**The home page, `/jatekok/` and `/valto/`** report to one website, told apart by path. Each
page carries its own copy of the tracker tag, which also records, under Sessions →
Properties:

- `viewport`: the browser window in CSS pixels. The device's screen is under Overview →
  Environment → More → Screen.
- `pixelRatio`: moved by both browser zoom and the system's display scaling.
- `pointer`: `coarse` for a touch screen.

**The competition** reports to a website of its own, from `tracking.ts` in
`apps/online-frontend`, and never from an admin page. Beside the properties above it records
the team's `language` and its competition's `category` and `year`, and these events:

| event | carries |
| --- | --- |
| `login`, `relay-started`, `strategy-started` | |
| `relay-finished`, `strategy-finished` | `points` |
| `connection-lost`: the board's alert showed | `page` |
| `crash`: the error screen showed | `page`, the error's message |

Only the browser that started a match reports its start and end, so each counts once per team.
