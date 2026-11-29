// A stand-in for bot_worker.js, which the suites cannot load: a worker runs a
// built file. Same methods (`BotWorkerMethods`, bot_pool.ts); `workerData.mode`
// picks what a call does:
//
// - "echo": answers `[[G.n], "echo"]`, after busy-waiting `G.sleepMs`; loops on
//   `G.loop`, throws on `G.throw`, takes its thread down on `G.crash`.
// - "ketkupac": plays minta-ketkupac's play phase the plainest legal way, or
//   loops on the match's `setupData.loop`.
import { setImmediate } from "node:timers";
import { workerData } from "node:worker_threads";
import workerpool from "workerpool";

const forever = () => {
  for (;;) { /* a search that never ends */ }
};

function echo({ G }) {
  if (G.loop) forever();
  if (G.sleepMs) {
    const until = Date.now() + G.sleepMs;
    while (Date.now() < until) { /* a slow search */ }
  }
  if (G.throw) throw new Error(G.throw);
  if (G.crash) {
    // Outside the call, so nothing catches it, and no answer.
    setImmediate(() => { throw new Error("the worker fell over"); });
    return new Promise(() => undefined);
  }
  return [[G.n], "echo"];
}

function ketkupac({ G }, setupData) {
  if (setupData?.loop) forever();
  if (G.selectedPile === null) return [[G.piles.findIndex(size => size > 0)], "selectPile"];
  return [[G.selectedPile, 1], "take"];
}

const strategy = { echo, ketkupac }[workerData.mode];

workerpool.worker({
  ready: () => true,
  play(_gameName, state, _botID, setupData) {
    const started = Date.now();
    const move = strategy(state, setupData);
    if (move instanceof Promise) return move;
    return { move, strategyMs: Date.now() - started };
  },
});
