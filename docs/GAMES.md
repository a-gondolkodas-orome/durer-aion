# Creating a new game

This is a game for the **live competition** (boardgame.io). A game for the
strategy practice site is a different shape entirely — see
[`apps/strategy-practice/README.md`](../apps/strategy-practice/README.md#adding-a-new-game),
and the `new-game` skill under that directory is the route.
[`AGENTS.md`](../AGENTS.md) § *Creating a New Game* holds the rules that keep it
safe: why the bot must not reach the served bundle, and the by-hand check for
that before a competition.

1. One self-contained folder in `packages/game/src/games/strategy/<game-name>/`.
   The reference games, which the reference competitions play
   (`reference.ts`), are the examples: `sablon/` is the one to copy, the
   least a game needs, in two languages, with an opening the bot draws;
   `ketkupac/` adds a turn of two steps, named roles and a step description.
   `20ocde/` is a game a round was held with, whose bot plans its turn of two
   X's as a whole and names them one at a time. Each holds

   - `game.ts` — the boardgame.io game definition
   - `strategy.ts` — the server bot, plus any lookup tables it imports
   - `board.tsx` — the React component for the game board
   - `main.tsx` — the game description shown to players: the game's own rules
     only. The board wrapper ends every description with what all the games
     share, the choice of role and the two wins in a row (`strategy.rulesCommon`),
     so a description that says it too shows it twice
   - `client.tsx` — `strategyClient(gameId)`, the three above without the bot

   No `index.ts` barrel: the three files are registered separately, below, and a
   barrel re-exporting the bot next to the board would undo that. More files are
   fine — a bot can keep its lookup tables in a file beside it — but what the bot and
   the board *both* need goes in `game.ts`. ESLint enforces it: `game.ts`,
   `board.tsx`, `main.tsx` and `client.tsx` may import nothing from beside them
   but `./game`, `./board` and `./main`, so a helper they share with the bot
   fails `npm run lint`.

2. Register it in the three registries under
   `packages/game/src/games/strategy/`, one per package entry:
   `strategy-games.ts` (the game definition — `game/strategy`),
   `strategy-bots.ts` (`game/bot`) and `strategy-client.ts` (`game/client`).
   Each is keyed by the game id a competition names (`StrategyConfig.gameId`),
   one per game and variant, e.g. `20o-c`; `strategyGames` lists the ids and
   the languages each one's board and description exist in, and
   `strategyGameFolders` the folder whose `client.tsx` plays it.
   The server's `games.ts`, which lists each game beside its bot, imports
   `game/strategy` and `game/bot`; the offline dry run all three. The live client
   imports none: it loads one game's built `client.tsx` from the backend
   ([`docs/DEPLOYMENT.md`](DEPLOYMENT.md) § *The strategy games' gate*).

What each file provides — the names are the ones the registries import. The
game's shape is typed as `GameType` in `packages/game/src/common/types.ts`, and
`gameWrapper` (`gamewrapper.ts`) adds everything the files below do not mention:
the clock, the test/live choice, choosing who starts, tries and score.

- **`game.ts`** exports `MyGameWrapper(variant)`, returning
  - no `name`: the host names the match — the live round
    `strategyGameName(gameId)`, the offline dry run one per competition
  - `setup`, the game's own half of `G` only
  - `moves`: a move sets `G.winner` when it decides a sub-game and ends with
    `events.endTurn()`. Each live game also scores the sub-game in its move
    (#459); `recordWinner` (`packages/game/src/common/types.ts`) does both,
    and says when the match is won
  - `possibleMoves`, every legal move: what a strategy picks from, and boardgame.io's
    `ai.enumerate`
  - optionally `turn`, boardgame.io's turn hooks. Not for the end of time:
    `gameWrapper` refuses every team move past it, in every phase, and ends
    the match on the first one

  A move takes as many arguments as you give it: `moves.changeCoins(K, L)` for
  a "pick two values, then commit" turn.

  A turn of several moves gets undo for free (#765): `boardWrapper` offers
  taking back the team's last move, one a click, until the turn ends. It is
  boardgame.io's own undo, restoring `G`, so keep everything about a
  half-played turn there, as `20ocde/` keeps its first X in `xsThisTurn`.
- **`strategy.ts`** exports `strategyWrapper(variant)`, returning
  `(state, botID) => [args, moveName]`: the bot's next move. The bot is asked
  again while the turn is its own, so a turn of several moves is named one move
  at a time, from the state as it is — which may be halfway through the bot's
  own turn (`BotStrategy` in `botwrapper.ts`). In the `startNewGame` phase it answers
  with `startingPositionMove(position)` — the bot is the only source of the
  opening position, which may name the game's own keys only.
- **`board.tsx`** exports `MyBoard`, which takes boardgame.io's `BoardProps` and
  draws the board alone. The countdown, the test/live and role buttons, the
  status line and the end table come from `boardWrapper`
  (`packages/common-frontend/src/common/boardwrapper.tsx`).

  A board is played from the keyboard as well as the mouse (#709): teams find
  the arrows and Enter much faster than clicking. Make every move a `<button>`
  and spread `useBoardKeys({ active })` (`board-keys.ts`) on what holds them —
  the arrows then step between the enabled ones, a grid's with
  `columns`, and focus comes back to the board once the bot has moved, since
  its turn disables every button. A turn of two steps moves focus on to the
  second itself, as `ketkupac/` does.

  Consider also making the bot's last move easy to see (#714): teams ask what
  it just did. How depends on the game, so this is a judgement, not a rule.
  The move records what the bot did in `G` (`lastMachineMove`,
  `lastJudgeTake`), and the opening position clears it. A game that places
  marks can tint the bot's cells, as `20ocde/` does; that stays true for the
  rest of the game. A game that takes things away has nothing left to tint:
  the reference boards draw what the bot took, faded, beside what is left, with
  its `−N`, and only while `botMovedLast` (`types.ts`) holds, since after the
  team's own move the picture no longer adds up. Where no picture is clear,
  saying it in the control's `aria-label` still helps.
- **`main.tsx`** exports the rules text shown above the board: one element
  for every language, or `{ hu, en }` for a game in both, of which the board
  shows the page's.

A relay is not a new game but a problem list: a competition's relay in
`packages/problem-bank/banks/`, which the live round's judge reads (the
server hosts every registered competition's matches as `relay--<id>` and
`strategy--<id>`), the offline dry run reads through
`rehearsed-round.ts`, and the relay practice site
serves from the banks it names in
`apps/relay-practise-frontend/src/practice-sets.ts`. The same secrecy applies to an unreleased problem set as to a
game.
