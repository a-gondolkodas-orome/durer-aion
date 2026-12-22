# Creating a new game

This is for the **live competition** (boardgame.io). A game for the strategy practice
site has a different shape:
[its own recipe](../apps/strategy-practice/README.md#adding-a-new-game). A relay is not a
new game but a list of problems: [`COMPETITIONS.md`](COMPETITIONS.md).

An unreleased game goes to the year's private repo only
([`COMPETITIONS.md`](COMPETITIONS.md#competition-secrecy)).

## 1. The folder

Copy a reference game into `packages/game/src/games/strategy/<game-name>/`:

- `sablon/` is the one to start from: the least a game needs, in two languages, with an
  opening the bot draws.
- `ketkupac/` adds a turn of two steps, named roles and a step description.
- `20ocde/` was played in a real round. Its bot plans a turn of two X's as a whole and
  names them one at a time.

| file | what it is |
| --- | --- |
| `game.ts` | the rules |
| `strategy.ts` | the server's bot; its lookup tables may sit in files beside it |
| `board.tsx` | the board |
| `main.tsx` | the description players read |
| `client.tsx` | `strategyClient(gameId)`: the above without the bot |

**The bot must never reach the players' browsers.** So there is no `index.ts` barrel, and
whatever the bot and the board both need goes in `game.ts`, not in a helper beside it.
ESLint enforces it: the other four files may import only `./game`, `./board` and `./main`
from their folder.

## 2. The registries

Register the game in all three, under `packages/game/src/games/strategy/`. Each is keyed by
the id a competition names it by (`StrategyConfig.gameId`), one per game and variant, such
as `20o-c`.

| registry | package entry | used by |
| --- | --- | --- |
| `strategy-games.ts` | `game/strategy` | the server, the dry run |
| `strategy-bots.ts` | `game/bot` | the server, the dry run |
| `strategy-client.ts` | `game/client` | the dry run |

In `strategy-games.ts`, `strategyGames` also lists the languages the board and description
exist in, and `strategyGameFolders` the folder whose `client.tsx` plays the game. The live
client imports none of the three: it loads the built `client.tsx` from the backend once
the team has started ([`DEPLOYMENT.md`](DEPLOYMENT.md#the-strategy-games-gate)).

## 3. What each file provides

`GameType` (`packages/game/src/common/types.ts`) is the game's type. `gameWrapper`
(`gamewrapper.ts`) adds the clock, the test/live choice, who starts, the tries and the score.

### `game.ts`

Exports `MyGameWrapper(variant)`, returning:

- `setup`: the game's own half of `G` only.
- `moves`: a move ends with `events.endTurn()`, and sets `G.winner` when it decides a
  sub-game. Call `recordWinner` (`types.ts`), which also scores a live game and says when
  the match is won.
- `possibleMoves`: every legal move, for the bot to pick from.
- optionally `turn`, boardgame.io's turn hooks. Not for the end of time, which
  `gameWrapper` handles.
- no `name`: the host names the match.

A move takes as many arguments as you like, such as `moves.changeCoins(K, L)` for "pick
two values, then commit".

A turn of several moves gets an undo button for free. It restores `G`, so keep everything
about a half-played turn there, as `20ocde/` keeps its first X in `xsThisTurn`.

### `strategy.ts`

Exports `strategyWrapper(variant)`, returning `(state, botID) => [args, moveName]`: the
bot's next move.

- The bot is asked again for as long as it is its turn, so it names a turn of several
  moves one at a time, from a state that may be halfway through its own turn.
- In the `startNewGame` phase it answers with `startingPositionMove(position)`. The bot
  is the only source of the opening position, which may name only the game's own keys.

### `board.tsx`

Exports `MyBoard`, which takes boardgame.io's `BoardProps` and draws the board alone.
`boardWrapper` draws the countdown, the buttons, the status line and the end table.

**It must be playable from the keyboard**, which teams find much faster: arrows choose,
Enter moves. Make every move a `<button>` and spread `useBoardKeys({ active })`
(`board-keys.ts`) on what holds them, with `columns` for a grid. It also brings the focus
back after the bot's move. A turn of two steps moves the focus to the second itself, as
`ketkupac/` does.

**Consider showing the bot's last move**, since teams ask what it just did. The move
records it in `G` (`lastMachineMove`, `lastJudgeTake`) and the opening position clears it.

- A game that places marks can tint the bot's cells, as `20ocde/` does.
- A game that takes things away can draw them faded, with a `−N`, as the reference boards
  do. Show it only while `botMovedLast` (`types.ts`) holds: after the team's own move the
  picture no longer adds up.
- Where no picture is clear, say it in the control's `aria-label`.

### `main.tsx`

Exports the rules shown above the board: one element for every language, or `{ hu, en }`.
Write the game's own rules only. The choice of role and the two wins in a row are added to
every game's description (`strategy.rulesCommon`).

## 4. Before the competition

Check that no bot leaked into the live client:

```bash
npm run build
grep -r sablon-maradek-0 apps/online-frontend/dist
```

It must find nothing. That string is a key in the reference bot's table, and it is in every
build that carries the bots. Then do the same with a key from your own bot's lookup table,
if it has one.
