# Durer Online Round framework

Real-time multiplayer framework for the online rounds of the
[Dürer competition](https://durerinfo.hu), a Hungarian team contest in mathematics.
Teams log in with a join code, solve a relay of problems, and play a strategy game
against a bot on the server. It is built on [boardgame.io](https://boardgame.io), with a
React frontend and a Node backend.

Past rounds are open to anyone: the
[relay practice site](https://gyakorlo.durerinfo.hu/valto/), in Hungarian, and the
[strategy games](https://gyakorlo.durerinfo.hu/jatekok/), in Hungarian and English.

## Getting started

You need [Node.js](https://nodejs.org/) in the version [`.nvmrc`](.nvmrc) names
(`nvm use` picks it up), and [Docker](https://www.docker.com/) for the online round only.
Your user must be in the `docker` group; never run the npm scripts with `sudo`.

### Just a practice site, without docker

```bash
npm ci
npm run dev:strategy-practice   # http://localhost:8012
```

### The whole online round

```bash
npm ci
npm run setup         # creates the gitignored .env files from their samples
npm run stack:up      # builds the site, then starts nginx + backend + postgres
npm run teams:import  # loads scripts/test.tsv
```

| where | what |
| --- | --- |
| `http://localhost` | the competition site; log in with the join code `000-0000-000` |
| `http://localhost/admin` | the admin pages; user `admin`, password `ADMIN_CREDENTIALS` from `.env.docker` |
| `npm run stack:psql` | the database |

`npm run stack:logs` follows the logs, and `npm run stack:down` stops it all.
[`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md) has the rest, a setup that reloads the
frontend as you edit included.

## What is in here

| app | what it is | served at | run it |
| --- | --- | --- | --- |
| `apps/online-frontend` | the live competition's site | `verseny.durerinfo.hu` | `npm run stack:up` |
| `apps/online-backend` | its game server | behind the same address | `npm run stack:up` |
| `apps/offline-frontend` | the dry run: a rehearsal of the round, all in the browser | `/proba-verseny/` | `npm run dev:offline` |
| `apps/relay-practise-frontend` | the relay practice site | `/valto/` | `npm run dev:relay-practice` |
| `apps/strategy-practice` | the strategy practice site | `/jatekok/` | `npm run dev:strategy-practice` |

The last three are on [gyakorlo.durerinfo.hu](https://gyakorlo.durerinfo.hu), which **every
push to `main` deploys**. `packages/` holds what the apps share: the games, the problems, the
React components and the types.

## Before you push

`npm run check` runs every CI check that needs no docker or browser, in two or three
minutes. `npm run lint:fix` settles most formatting complaints.

## Where to read on

| I want to… | read |
| --- | --- |
| make my first change, open a pull request | [`CONTRIBUTING.md`](CONTRIBUTING.md) |
| run and debug the apps, understand a failing check, change a setting | [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md) |
| add a game to the strategy practice site | [`apps/strategy-practice/README.md`](apps/strategy-practice/README.md#adding-a-new-game) |
| add a game to the live competition | [`docs/GAMES.md`](docs/GAMES.md) |
| add a competition or a relay, and keep it secret until the round | [`docs/COMPETITIONS.md`](docs/COMPETITIONS.md) |
| import teams, set start times, pull the scores | [`docs/ADMIN.md`](docs/ADMIN.md) |
| deploy the competition server | [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) |
| understand how a live round works | [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) |
| update a dependency | [`docs/DEPENDENCIES.md`](docs/DEPENDENCIES.md) |
| see what changed lately | [`CHANGELOG.md`](CHANGELOG.md) |
