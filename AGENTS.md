# Durer Online Round Framework

Real-time multiplayer framework for online math competitions with interactive
games, built on boardgame.io.

[`README.md`](README.md) is the entry page, for people: what this is, how to start
it, where to read on. **Keep it short** — detail goes in the doc that owns it, and
the README gains at most a link:

- [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md) — running the apps locally, the checks,
  the env files
- [`docs/ADMIN.md`](docs/ADMIN.md) — the admin page, importing teams, start windows, the
  scoring pull, usage tracking
- [`docs/COMPETITIONS.md`](docs/COMPETITIONS.md) — adding a competition or a relay, moving
  one between the database and code, competition secrecy
- [`docs/GAMES.md`](docs/GAMES.md) — creating a game for the live competition
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — how the live round runs: a team's way
  from login to score, and how the server-side bot gets its turn
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — the competition server
- [`docs/DEPENDENCIES.md`](docs/DEPENDENCIES.md) — dependency updates
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — the human front door; carries the commit and
  pull request rules
- [`CHANGELOG.md`](CHANGELOG.md) — the notable changes, about a month at a time

This file is the map and the rules an agent must not get wrong.

## Project Structure

This is a **Turborepo monorepo** with npm workspaces:

```
apps/
  backup-endpoint/    # the backup round's login and upload Lambdas (#717), deployed from infra/, and the organisers' three commands for them
  online-frontend/    # React frontend for multiplayer (Vite)
  online-backend/     # Node.js server with boardgame.io + Koa
  offline-frontend/   # the offline dry run, served at /proba-verseny/ (Vite)
  relay-practise-frontend/  # the public relay practice site, served at /valto/
  strategy-practice/  # the public strategy game practice site (from the durer-jatekok repo), served at /jatekok/
packages/
  game/               # Game logic (boardgame.io games); strategy games carry their bot and board in their own folder, and the relay's judge is the `game/relay-judge` entry, serving a relay's problems from problem-bank and holding none of its own
  problem-bank/       # the competitions held in code and the problems their relays refer to by id (#137), one bank per file under banks/; the server validates it at start, and the relay practice site serves its relays
  common-frontend/    # Shared React components
  schemas/            # TypeScript models/types
  strategy-engine/    # the strategy practice site's game engine: rules, moves, bots, match state, no framework
pages/                # static content the Pages deploy serves but no app builds
```

**"Practice" alone is ambiguous — say which one.** The *strategy practice* site
(`apps/strategy-practice`, `/jatekok/`), the *relay practice* site
(`apps/relay-practise-frontend`, `/valto/`) and the offline *dry run*
(`apps/offline-frontend`, `/proba-verseny/`) are three different apps. The first
two are the practice sites; the dry run is a rehearsal of the competition round.
A past round's relay joins the relay practice site by the `relay-practice-set`
skill, `.claude/skills/relay-practice-set/`.

**`apps/strategy-practice` is a workspace, but not like the others**: it keeps
its own ESLint and vitest configs, which turbo and the root `vitest.config.mts`
run alongside everything else. Its own
[`AGENTS.md`](apps/strategy-practice/AGENTS.md) — which loads automatically when
you work under that directory, since memory files nest by directory and settings
do not — is the authority on everything inside it, § *How this app sits in the
monorepo* included.

**Do not run `npm ci` from a workspace directory.** There is one lockfile, at the
root. From a workspace npm installs that subtree, leaves the root's own
dependencies unmet — which the other apps then fail to build against — and exits
0 while doing it.

**Never run `npm audit fix --force`**: its fix for boardgame.io's advisories is a
four-year downgrade of it. Don't build toward replacing boardgame.io either (#277).

## Tech Stack

- **Frontend**: React 19, Vite, MUI (Material-UI), React Router
- **Backend**: boardgame.io server, Koa, PostgreSQL (via bgio-postgres)
- **Build**: Turborepo, TypeScript, tsdown. **The packages have no build**: their
  `exports` name their TypeScript source, and each app compiles what it imports
  — the frontends with Vite, the backend and `backup-endpoint` as tsdown bundles.
  Never point an `exports` entry at a `dist`, or alias a package in a config:
  a second way in can go stale (#418)
- **Testing**: vitest, React Testing Library — no Jest. Every suite is
  `*.test.ts(x)` beside what it tests, and which of the two vitest projects runs
  one follows from its **path**: the root project excludes
  `apps/strategy-practice` and `packages/strategy-engine`; that app's config
  includes exactly those two, and adds Tailwind and its own build setup

## Development Commands

[`README.md`](README.md) has the stack in four commands;
[`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md) is the authority on the rest — the
reloading setup without docker, and *The checks CI runs* for the eight gates. `npm run check` is the six that need no docker or browser, cheapest first,
and is what to run before pushing. All of it covers `apps/strategy-practice`
too; `npm test --workspace=strategy-practice` is that app's suite alone. Every
long docker invocation lives in a root npm script rather than in prose, so it is
written down once.

## Creating a New Game

For a game on the *strategy practice* site, the `new-game` skill,
`apps/strategy-practice/.claude/skills/new-game/`, is the route. For the *live competition*
(boardgame.io), [`docs/GAMES.md`](docs/GAMES.md) is the recipe:
one self-contained folder under `packages/game/src/games/strategy/<game-name>/`
holding `game.ts`, `strategy.ts`, `board.tsx`, `main.tsx` and `client.tsx`,
registered in the three registries beside it — one per package entry. Three rules
there decide whether the change is safe, and all fail late if you get them
wrong:

- **No `index.ts` barrel, and nothing shared between the bot and the board
  outside `game.ts`.** A helper beside them is a file the `game/bot` entry and
  the client entry have in common. ESLint allows a game folder's `game.ts`,
  `board.tsx`, `main.tsx` and `client.tsx` no import from beside them but
  `./game`, `./board` and `./main`, and only `strategy-bots.ts` may import a bot (`eslint.config.mjs`)
- **The live client loads a strategy game only from the backend's gate**
  (#643): each `client.tsx` builds to `dist/gated/`, and the build fails if a
  game's code lands elsewhere ([`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md))
- **The live client must not ship the bot.** ESLint forbids the `game/bot`
  specifier everywhere but the server and the offline dry run — the dry run
  imports it on purpose, since its bot runs in the browser after the game is
  public. Before a competition, still check by hand: `npm run build`, then grep
  `apps/online-frontend/dist` for a lookup-table key. `sablon-maradek-0`, the
  reference template bot's marker table, is in every build that carries the
  bots, so finding it absent there means something

**A board is played from the keyboard too** (#709): the arrows choose, Enter
moves. Every move is a `<button>`, and the reference boards show the shared
`useBoardKeys` hook that does the rest; `docs/GAMES.md` says how.
Consider also showing the bot's last move (#714) — a recommendation, not a
rule, since a game that takes things away has no obvious way to; the same
doc says what the reference boards do.

**The rules and the bot are typechecked without the DOM**, because the server
runs them: `packages/game`'s typecheck reads them a second time under
`tsconfig.rules.json`. A `document` in `game.ts` or `strategy.ts` fails there,
though the editor, which reads `tsconfig.json`, accepts it; a board may use
whatever the browser gives it.

## Environment, deployment, secrecy

`npm run setup` seeds the three gitignored `.env` files from their committed
samples; [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md) § *Configuration you may want to change* is the
table of what reads which. The real competition, `verseny.durerinfo.hu`, runs on
nginx + docker compose (`npm run stack:prod`), not GitHub Pages —
[`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) is the walkthrough.

**A push to `main` deploys the public site** — `/jatekok/`, `/valto/` and
`/proba-verseny/` in one artifact, with no staging step and no approval; the
workflow going green is the cutover. The testers' dry run is the *other* Pages
deploy, published on demand to the year's *private* repo; the two workflows are
guarded in opposite directions and `workflow-safety.test.mjs` pins both.

**Nothing about an unreleased game may appear in a public commit.** A new
competition's game is developed and deployed from the year's private synced repo
until the competition is over; [`docs/COMPETITIONS.md`](docs/COMPETITIONS.md) § *Competition secrecy*
is the authority, and says how that repo is set up.

## Key Conventions

[`CONTRIBUTING.md`](CONTRIBUTING.md) carries the rules about working: commit
subjects, where a test goes and what it must not print, pull request scope, and
the traps that cost the most time. Read it rather than repeating its contents
here. What follows is the rest.

- Games are organized by type: `strategy/` (two-player), `relay/` (team relay),
  and the winner is tracked in `G.winner`
- Use Hungarian for user-facing text (the competition is in Hungarian). The
  strategy practice site is the exception: it has an HU/EN switcher (and a
  `?lang=` param), and the relay practice site opens in the same `?lang=` or
  stored choice. User-facing English uses British spelling
- **Formatting is ESLint's, through `@stylistic`, not prettier's.**
  `eslint.stylistic.mjs`, which both configs import, holds the character-level
  rules and says why a rule joins that set only if it fixes characters, never
  line breaks: layout here often carries meaning, and `--fix` must not rewrite
  it. Generated lookup tables have those rules switched off by name
  (`stylisticRulesOff`), which keeps every rule about meaning applying to them
- Comment what is not evident from the code — a rule the condition alone does not
  imply, a non-obvious invariant, why an apparently redundant branch exists. A
  comment restating the line below it is noise
- **A comment describes the code as it stands.** What it did before, and which
  change moved it, belong to the commit and the PR — no "previously", no "this
  PR removes". Where the past is the point, state it in the present, as a
  standing hazard. Suites are the exception: a regression test names its bug
- Say a thing once: rationale lives in the doc that owns the decision, and
  comments point at it rather than restating it
- In prose and comments, name a file by its basename when that is unique in the
  repo — a path goes stale on every move, a basename does not. A path is for what
  reads it, for a name the repo repeats, and for a markdown link worth clicking
- Cover major new functionality with unit tests — for a new game, the game logic
  first: move validators and the strategy, the pure functions where a wrong
  branch decides a competition. Trivial wiring (exports, registration,
  pass-through props) needs none, and exhausting every branch is not the goal
- Keep PR descriptions and review comments short. Say what changed and why, and
  stop; the diff, the commit messages and the linked docs carry the rest
- A PR body carries one Claude Code footer, and it is not the agent's to write —
  the integration appends one to every body it opens. A *comment* is the other
  way round: the duplicate is stripped there, so write it
- An agent opening a PR assigns the person it is working for, and names its
  session for what the work is about, not for the ticket alone — `#461 duplicate
  socket.io copy in the lockfile`, not `Issue 461 investigation`
- An agent pushes its work to `claude/<topic>`, a few kebab-case words saying
  what the change is about — `claude/snackbar-above-keyboard`, not the random
  name its session was assigned. Rename before the first push; a branch already
  on the remote, or one a PR already tracks, keeps its name. This is the
  explicit permission a session's "push only to the assigned branch" rule asks
  for
- Permission to commit to someone else's branch is not permission to comment on
  their PR: ask first before posting to a thread you do not own
- A PR's discussion is the people's, even on a PR the agent opened: comments,
  replies and resolving threads ask the person first (`.claude/settings.json`),
  and review requests are refused. Unless asked to post, push the change, then
  say in the session what you would have posted
- So is every issue write — a comment, an edit, closing or reopening, a label,
  an assignee, a field such as priority, a sub-issue link — each asked for and
  approved on its own; `.claude/settings.json` asks before each one
- Watching a PR, and scheduling a check-in on it, ask the person first, and an
  agent subscribes only when asked. Do not merge or rebase the base branch into a
  PR, or across a stack, unless asked or the PR has a conflict; a stack is
  rebased once, just before it lands
- Do not `@`-mention anyone not already involved in a thread: a mention is a
  notification. Naming a person plainly, or referring to their PR by number, says
  the same thing without pulling them in
