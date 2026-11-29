// The bot worker: runs the strategies off the server's thread, one call at a
// time, for bot_pool.ts. Built beside server.js (tsdown.config.mts).
import * as workerpool from "workerpool";
import { runStrategy } from "game";
import { hostedStrategies } from "./strategies";
import type { BotWorkerMethods } from "./bot_pool";

const strategies = hostedStrategies();

// A literal, checked with `satisfies`: an interface-typed value is not
// assignable to the method map `workerpool.worker` takes.
workerpool.worker({
  ready: () => true,
  play(gameName, state, botID, setupData) {
    const strategy = strategies[gameName];
    if (strategy === undefined) throw new Error(`no strategy plays ${JSON.stringify(gameName)}`);
    return runStrategy(strategy, state, botID, setupData);
  },
} satisfies BotWorkerMethods);
