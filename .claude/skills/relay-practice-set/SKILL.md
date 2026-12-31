---
name: relay-practice-set
description: Add a past Dürer round's relay (váltó) problems to the relay practice site, /valto/, from the round's LaTeX sources — usually a zip of a year's feladatok, pub and mo files. Use when asked to add an edition's final, local or online relay, or to fix how a bank's problem texts or figures render there.
---

<!-- cspell:ignoreRegExp /\\[a-zA-Z]+/g -->

# Add a round's relay to the relay practice site

A practice set is a bank in `packages/problem-bank/banks/`, registered as
docs/COMPETITIONS.md § *From a finished round to a practice set*, steps 3 and 4, says. That
section makes a bank from a database export; this skill makes one from the
round's LaTeX sources, which is how most past rounds arrive.

## 1. Before writing anything

- **Is the round public?** This repo is public, and a push to `main` deploys
  the site. Check on https://durerinfo.hu/ that the round has been held and its
  problems are published (each round has a post, and the archive lists them
  under *Feladatsorok*). If not, stop: docs/COMPETITIONS.md § *Competition secrecy*.
- **Ask whether an English version exists.** Only some rounds have one (the
  E+ category's relay usually does). A bank's competition lists the languages
  it has, and a problem with `en` content gets it.
- **Check what is there already**: `ls packages/problem-bank/banks/`. The same
  edition's other rounds are separate banks, and a problem used by two rounds
  is written into each.

## 2. Reading the sources

- `<ed>V<cat>_pub.tex` (the file name's edition can be a template's left-over:
  trust its contents) lists the relay in order as
  `\feladatinput{<points>}{<name>}{...}`, from the folder its `\mappa` names.
- `<ed>V<cat>_mo.tex` holds the answer key: `\kat-<n> & <answer> &
  \partialinput{..}{..}{<path>/<name>.tex} & <points>p`. Pair the two lists by
  position and assert the names and points agree; they have disagreed.
- `<name>.tex` is the text. Comments (`%`) hold authors, old wordings and
  alternative answers: drop them. `<name>_kep.tex` beside it, if present, is
  the figure, and a `\includegraphics` not commented out is one too.
- `answer` must be one integer. A time is written as the text asks (21:48 is
  `2148`). Where the contest accepted a second answer too, the bank keeps the
  key's, and the commit says so.
- A team can type an answer from 0 to 9999 only. A larger one is asked for
  as its remainder mod 10000: add `\textbf{Válaszként az eredmény 10000-es
  maradékát adjátok meg!}` to the text, as the 6th edition's final does.
- Hints are shown to nobody (`problem-form.ts`): leave them out.

## 3. The text is LaTeX, never HTML

`ExerciseTask.tsx` renders `problemText` with latex.js, which reads the text
content only. HTML tags vanish: paragraphs merge, lists and tables flatten, and
a `<` in math starts a tag that cuts the text short.

- Paragraphs are `\n\n`. Math is `$…$` or `\(…\)`; `<` and `>` in math are
  `\lt` and `\gt`.
- latex.js has `\textit`, `\textbf`, `\\`, `itemize`, `enumerate`,
  `\item[A)]`, `center`, and `\%`, `\_`, `\&`, `\{ \}`. It has no `tabular`,
  `\textsubscript` or `\textsuperscript`, and drops side-by-side layout.
- `%` starts a comment: a literal one is `\%`, or the rest of the text is
  lost without an error.
- Quotes are „…” in Hungarian and “…” in English, not ``…'' or straight ones.
- Remove `\vspace`, `\newpage`, `\noindent` and the like, and the
  `\IfStrEq{\tipus}…` switches of the source's templates.
- latex.js forgives a lot, so a text that parses can still be garbled: a
  backslash missing (`frac`, `/[` for `\[`), an unclosed `\(`, `x_10` for
  `x_{10}`. Render every text and look at it (§ 6).

**A table becomes a figure** (§ 4), and the text says *az alábbi táblázat*,
since the figure is shown below the text. A table that is only a list, such as
a race's finishing order, reads better as a sentence or a column of lines.
Numbered lines, as in a list of statements, are an `enumerate` with the
source's numbers as labels, `\item[\textbf{99.}]`, and `\item[] \(\vdots\)`
for a gap: centred lines broken by `\\` do not align.

## 4. Figures

- TikZ: `npm run figure:svg -- <file.tex>...` (docs/COMPETITIONS.md § *Figures*). A figure needing the round's own macros (a
  `\newcommand` in the preamble files under `magic/`) is given as a whole document with
  that definition, as is one that needs extra TikZ libraries.
- A table: the `tabular` alone, in a `standalone` document, through the same
  script.
- A raster with no TikZ source stays the source's PNG, unless it is blurry
  (a few hundred pixels wide, or drawn in Paint) and simple to draw: a grid,
  seven-segment digits, touching circles, a polygon or a circle with labelled
  points and angles. Redraw that in TikZ, the same picture with nothing added.
  A freehand shape, a photo-like texture, a chess piece or a 3D arrangement the
  answer depends on stays a PNG. Two pictures one problem shows go into one
  `standalone` document, one above the other.
- Look at every result on a contact sheet before handing them over, zoomed
  in too. The sources' TikZ is often careless, and three faults recur: line
  widths mixed by accident (`line width=0mm` is a hairline beside the 0.4pt
  default), pieces that share an edge but have their corners computed
  separately, so the edge is drawn twice slightly apart, and an invisible
  bounding box that leaves a wide margin. Redraw such a figure: one width,
  each shared point defined once (a rotation for a symmetric figure), the
  picture's own bounds.
- A figure corrected after the user uploaded it gets a new random name, so no
  cached copy of the old one is shown.

## 5. Images live on S3, and the user uploads them

Never try to upload. Name each file `<16 random letters and digits>-<name>.svg`
(or `.png`), put them in one folder per year, and send the user a zip of
those folders from the gitignored `scripts/figures/output/`. The folder is the
S3 prefix, `problems/<year>/`, by the calendar year the round was held in: for
edition N, N + 2006 for a local (*helyi*) or online round, in the autumn, and
N + 2007 for a final (*döntő*), in the winter after it. So `problems/2025/` is
the 19th's local and online rounds and the 18th's final. Never `teacher/` or
`dev/`: the bucket deletes `dev/` after 30 days. Ask the user to upload each
folder under that prefix to the `durerimages` bucket, then set

    imageUrl: 'https://d8mrh3m0zig2l.cloudfront.net/<prefix>/<file>'

on the problem's content in every language that has it: CloudFront serves the
bucket, which does not answer public requests itself. Once they say it is
uploaded, check that every URL opens (`npm run bank:images -- <bank-name>`)
and matches the local file's checksum. A redrawn figure gets a new random name rather than overwriting the old file,
since CloudFront keeps serving its cached copy of a key.

## 6. The bank, and checking it

- Ids: a competition's and a problem's are 10 random lowercase letters and
  digits, then `--` and a slug (`ENTITY_ID_PATTERN`): `--19-local-a`, and the
  problem's name for a problem. Keep the ids of a bank you regenerate. A
  competition's slug is also its link, `/valto/?set=19-local-a`
  (`set-link.ts`), so no two listed sets share one.
- Metadata: `{ kind: 'competition', edition, round: 'final' | 'local' |
  'online', category }`. The header comment says which round it is and why a
  figure is a PNG, as the other banks' do.
- Register it in `all.ts` and `practice-sets.ts` (`listedIds` keeps edition,
  then round, then category order).
- Render every text in latex.js 0.12.6, the version `ExerciseTask.tsx`
  loads, and read the screenshots: `npm run dev:relay-practice`, or a page
  that renders each text in a `<latex-js>` element. Look for parse errors
  in the console and for garbled math in the image.
- Spelling: `npm run spell-check:hu-triage` regenerates the hunspell list and
  names the words it does not know. Fix the typos (the sources have them),
  and add names to `cspell/hungarian-words.txt` without reordering it.
- `npm run check`, then commit. The commit lists every fix made to the
  sources' wording or answers.
