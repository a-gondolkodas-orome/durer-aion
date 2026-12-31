# Changelog

The notable changes, about a month at a time. Each section covers the pull
requests merged since the previous one, up to the date in its heading, and is a
summary of them rather than a list. A quiet month gets one line. The merged pull
requests are the full record.

Each section opens with what a contestant, an organiser, a tester or a visitor to
the practice sites would notice, at most about eight bullets. *For developers*
follows, at most about five: only what changes how someone works in this repo —
a new command or gate, a removed package, a new convention — or a decision they
need to know. What was refactored is not enough. In both parts the most important
comes first, not the earliest merged.

## December 2026, as of 2026-12-31

- **Every released relay is on the relay practice site**, `/valto/`: editions 13
  to 18 are new, 19 and 20 have the released rounds they lacked, several rounds
  can be played in English too, and a set has a link of its own to share (#927,
  #912, #925, #922, #923, #908, #964)
- **In the live round**, a team can take back a move within its own turn in the
  strategy games, a strategy move sent after the 10-second allowance is refused,
  and the countdown follows the server's time even while the bot is thinking
  (#911, #904, #900)
- **The admin page edits every competition and problem**: besides creating their
  own from scratch, organisers can now fix the ones held in code too, without a
  deploy, and upload images for problems (#998, #999, #943)
- **A round's results download from the admin page**, and the team import takes
  CSV with Hungarian column names (#1003, #958, #994)

### For developers

- Two features are merged but not deployed: teacher accounts, for teachers to
  build and share their own relays on a separate server
  (`npm run stack:teacher`), and the backup round's login, uploads and scoring on
  AWS Lambda (`apps/backup-endpoint`) (#945, #954, #970, #980, #982, #987)
- A changed database model needs a migration, which the backend runs as it
  starts (#995)

## November 2026, as of 2026-11-30

- **Competitions are data, and organisers build them on the admin page**: a
  competition carries its games, relay, categories, languages and wording, and
  can be created from scratch, edited with a review before saving, its relay
  composed and its problems edited beside the team's view, and imported or
  exported as a bundle. Competitions stored in the database are served beside
  the ones in code, and teams see their own competition's name, language, rules
  and closing words (#882, #865, #879, #881, #871, #864, #848, #851, #843, #885,
  #884, #796, #782, #793, #794)
- **Matches start only inside a start window**, the competition's or one an
  organiser sets for the team; teams still log in and see their results outside
  it (#775, #776)
- **A team no longer waits forever on the bot**: a judge's turn lost to a
  restart is taken when the board syncs, and a strategy that fails plays a
  random legal move, notes it in the match log and tells the team (#669, #668,
  #877, #876)
- **The strategy game reaches a team only once it has started it**, and is out
  of the public build. Socket packets need their match's credentials, each
  client's traffic is limited, and a packet for an unknown match no longer takes
  the backend down (#855, #860, #836, #783)
- **The strategy boards**: a team can give up a game or end the round early at
  0 points, play from the keyboard, see the bot's last move, and look at a
  finished board again; test and live games and the points at stake are marked,
  and the board says when it is waiting on the judge (#873, #874, #866, #872,
  #778, #723, #758, #667)
- **The team pages are redesigned**: a shorter header naming the other round,
  new cards, the home screen's rules in short lines, a finished round's full
  results on the home page, and no page reload to start, go home or see a
  refusal. The relay opens the numeric keyboard on phones, shows what a guess
  is worth, enlarges a task's image, and says that three wrong tries gives a
  problem up (#759, #756, #867, #757, #774, #747, #743, #749, #771, #761, #727,
  #726)

### For developers

- Competitions and the problems their relays refer to live in
  `packages/problem-bank`, checked by a validator at server start; the database
  is a second source beside it (#730, #740, #745, #754, #843)
- Reference competitions with their own games, at `/minta-verseny/`, are the
  test bed and the new-game example instead of a released game (#803)

## October 2026, as of 2026-10-31

- **The 20th online round's games are public** (#659, #660)
- **Teams see their results in detail**: a running points table under the relay
  clock, the live games so far on the strategy board, and per-problem and
  per-game tables on both end screens and the home page (#611, #610)
- **boardgame.io's unauthenticated lobby API under `/games` is closed** (#636)
- **Team deletion is gone**, with the archive of deleted teams: deleting a team
  mid-round let it play on. Organisers can instead reveal a team's email and join
  code in its dialog, the match log stamps each move with its time, and the TSV
  import accepts uploads again (#646, #648, #551, #602, #638, #511)
- **A relay whose time ran out keeps its score** in the dry run and on
  `/valto/`, where closing the end dialog used to record 0 (#653)
- **The practice sites and the public dry run are tracked in umami**; `/valto/`
  remembers the language choice, and browsers no longer offer to translate the
  pages (#605, #607, #629, #654, #546)

### For developers

- Database code is tested against a real postgres, in process through PGlite —
  no docker, so it runs in `npm run check` (#632, #664)
- The strategy practice site is on i18next; the old `{ hu, en }` translation
  framework is removed (#614–#620, #622)

## September 2026, as of 2026-09-28

- **Team sessions are safer.** A team's session lives in an HttpOnly cookie
  instead of the URL, team secrets and match metadata are no longer served to
  unauthenticated callers, and guessing a join code is rate-limited (#433, #419,
  #458)
- **The bot's strategy is no longer in the page contestants load** (#429)
- **Round fixes**: resetting a match closes only the team's current match, and
  the clock poll no longer uses up a turn's move limit (#535, #510)
- **Organisers can undo a team deletion**: a tab lists deleted teams, with
  restore and batch delete. Team lookup ignores case, and the results TSV has the
  right columns and is built from fresh match data (#477, #478, #506, #569)
- **The testers' dry run can be published again**, to the year's private repo
  (#492, #486)
- **The public sites share one look**: the strategy practice site is restyled
  after the online round, the homepage takes the practice sites' green, and
  mobile layouts are fixed. `/jatekok/` falls back to the browser's language
  (#404, #538, #482, #548)

### For developers

- `packages/game` has separate shared, bot and client entries; a game's bot and
  board share nothing but `game.ts`, and a test fails if the bot reaches the
  served bundle (#429)
- The backend is one tsdown bundle built from the packages' source, and the
  packages ship ESM only (#422, #423)
- Formatting is ESLint's, through `@stylistic`, from one config for the whole
  repo — no prettier (#398, #407)
- DEPLOYMENT.md is rewritten against the real stack; nginx takes TLS through an
  include, and CI builds the deployed docker images (#305, #455, #435)
- Agent instructions live in `AGENTS.md`, for every agent; `CLAUDE.md` only
  imports it (#581)

## August 2026, as of 2026-08-31

- **The strategy practice site joins the other public sites**: it moved into
  this repo, and one deploy serves `/jatekok/`, `/valto/` and `/proba-verseny/`
  from gyakorlo.durerinfo.hu (#238, #244, #262)
- **New relay practice site** at `/valto/`, with a way back to the choice between
  relay and strategy practice (#224, #403)
- **The relay answer form** checks an answer only once it is submitted, and its
  error line no longer shifts the form (#336, #334)
- **The admin page can export the team table**, and its team filter matches `%`
  and `_` literally (#312, #351)
- **Pages stay up** when the latex.js CDN is unreachable, and game routes no
  longer crash over plain http (#264, #266)
- **The Dürer dragon is the favicon everywhere** (#273)

### For developers

- `apps/strategy-practice` is a workspace, with its own ESLint and vitest configs
  run alongside the rest (#238, #256)
- boardgame.io stays: the replacement plan is retired; its React-free engine
  remains as `packages/strategy-engine` (#287, #288)
- React 19 throughout; Recoil and tsup are gone (#253, #252, #282)
- CI gates typecheck, tests and spell-check, on a pinned toolchain (#233, #232,
  #391, #229)
