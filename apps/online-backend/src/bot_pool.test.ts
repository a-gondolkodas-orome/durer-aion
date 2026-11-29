import { join } from "node:path";
import type { State } from "boardgame.io";
import { BotPool, BotPoolUnavailable, StrategyWorkerFailure } from "./bot_pool";

/** The fixture in its echo mode: what each call does is in its `G`. */
const FIXTURE = join(__dirname, "fixtures", "strategy_worker.mjs");

/** Short, so a test of a missed deadline takes a second, and long enough
 *  that a busy runner does not push a call meant to make it past it. */
const DEADLINE_MS = 1000;

/** A call that thinks for most of the deadline, well clear of either side. */
const SLOW_MS = 600;

const stateOf = (G: Record<string, unknown>) => ({ G }) as unknown as State;

describe("the bot pool", () => {
  let pool: BotPool;

  beforeEach(async () => {
    pool = new BotPool({ worker: FIXTURE, deadlineMs: DEADLINE_MS, workerData: { mode: "echo" } });
    await pool.start();
  });

  afterEach(async () => {
    await pool.close();
  });

  const ask = (G: Record<string, unknown>) => pool.ask("a game", stateOf(G), "1", undefined);

  it("answers with the strategy's move and how long it took", async () => {
    const answer = await ask({ n: 7, sleepMs: 20 });

    expect(answer.move).toStrictEqual([[7], "echo"]);
    expect(answer.strategyMs).toBeGreaterThanOrEqual(20);
  });

  it("answers one call while another is still thinking", async () => {
    const slow = ask({ n: 1, sleepMs: SLOW_MS });
    const started = Date.now();

    await ask({ n: 2 });

    expect(Date.now() - started).toBeLessThan(SLOW_MS - 200);
    expect((await slow).move).toStrictEqual([[1], "echo"]);
  });

  it("gives up on a strategy that loops, and answers the next call from a fresh worker", async () => {
    const started = Date.now();

    await expect(ask({ loop: true })).rejects.toThrow(
      new StrategyWorkerFailure(`missed its ${DEADLINE_MS} ms deadline, and its worker was replaced`));
    expect(Date.now() - started).toBeLessThan(DEADLINE_MS + 500);

    // Both at once: two workers again, neither of them the one that looped.
    const answers = await Promise.all([ask({ n: 3 }), ask({ n: 4 })]);
    expect(answers.map(({ move }) => move)).toStrictEqual([[[3], "echo"], [[4], "echo"]]);
  });

  it("fails a call whose worker crashes as it fails one that times out, and replaces the worker", async () => {
    const failed = ask({ crash: true });

    await expect(failed).rejects.toBeInstanceOf(StrategyWorkerFailure);
    await expect(failed).rejects.toThrow(/crashed its worker \(the worker fell over\), which was replaced/);
    const answers = await Promise.all([ask({ n: 5 }), ask({ n: 6 })]);
    expect(answers.map(({ move }) => move)).toStrictEqual([[[5], "echo"], [[6], "echo"]]);
  });

  it("rejects with what a strategy threw, and keeps its worker", async () => {
    const failed = ask({ throw: "no entry for this position" });

    await expect(failed).rejects.toThrow("no entry for this position");
    await expect(failed).rejects.not.toBeInstanceOf(StrategyWorkerFailure);
    expect((await ask({ n: 8 })).move).toStrictEqual([[8], "echo"]);
  });

  it("queues calls beyond its workers, each under its own deadline", async () => {
    // Two calls fill both workers; the third waits, and its deadline starts
    // only once a worker takes it: from the queueing, it answers past the
    // deadline.
    const answers = await Promise.all([SLOW_MS, SLOW_MS, SLOW_MS].map((sleepMs, n) => ask({ n, sleepMs })));

    expect(answers.map(({ move }) => move)).toStrictEqual([[[0], "echo"], [[1], "echo"], [[2], "echo"]]);
  });

  // workerpool leaves a queued call whose post throws pending, and the worker
  // it took, for ever (bot_pool.ts).
  it("fails a call it cannot post, even one queued behind busy workers, and keeps both workers", async () => {
    const busy = [ask({ n: 1, sleepMs: 300 }), ask({ n: 2, sleepMs: 300 })];

    await expect(ask({ n: 3, notData: () => 1 })).rejects.toThrow(/could not be cloned/);
    await Promise.all(busy);
    const answers = await Promise.all([ask({ n: 4 }), ask({ n: 5 })]);
    expect(answers.map(({ move }) => move)).toStrictEqual([[[4], "echo"], [[5], "echo"]]);
  });
});

describe("the bot pool, when its workers cannot load", () => {
  // loads[0] counts the workers that started loading; loads[1] is 1 while
  // they fail to (fixtures/strategy_worker.mjs).
  const loads = new Int32Array(new SharedArrayBuffer(8));
  let pool: BotPool;

  beforeEach(() => {
    Atomics.store(loads, 0, 0);
    Atomics.store(loads, 1, 0);
    pool = new BotPool({ worker: FIXTURE, deadlineMs: DEADLINE_MS, workerData: { mode: "echo", loads } });
  });

  afterEach(async () => {
    await pool.close();
  });

  const ask = (G: Record<string, unknown>) => pool.ask("a game", stateOf(G), "1", undefined);
  const settled = () => new Promise(resolve => setTimeout(resolve, 200));

  // So the image build's sanity check fails on a worker that cannot load.
  it("rejects a start", async () => {
    Atomics.store(loads, 1, 1);

    await expect(pool.start()).rejects.toThrow(
      new StrategyWorkerFailure("crashed its worker (this worker cannot load), which was replaced"));
  });

  it("fails calls fast as worker failures, does not reload on its own, and recovers once loading works", async () => {
    await pool.start();
    Atomics.store(loads, 1, 1);
    await expect(ask({ crash: true })).rejects.toBeInstanceOf(StrategyWorkerFailure);
    await settled();
    const afterCrash = Atomics.load(loads, 0);
    await settled();
    expect(Atomics.load(loads, 0)).toBe(afterCrash);

    // Each lands on the worker still loaded or on one that fails to load:
    // none waits.
    const started = Date.now();
    const results = await Promise.allSettled([ask({ n: 1 }), ask({ n: 2 }), ask({ n: 3 })]);
    expect(Date.now() - started).toBeLessThan(DEADLINE_MS);
    for (const result of results) {
      if (result.status === "rejected") expect(result.reason).toBeInstanceOf(StrategyWorkerFailure);
    }

    Atomics.store(loads, 1, 0);
    await settled();
    const answers = await Promise.all([ask({ n: 4 }), ask({ n: 5 })]);
    expect(answers.map(({ move }) => move)).toStrictEqual([[[4], "echo"], [[5], "echo"]]);
  });
});

describe("the bot pool, closed", () => {
  it("rejects a start it closes before, and every call after, as unavailable", async () => {
    const pool = new BotPool({ worker: FIXTURE, deadlineMs: DEADLINE_MS, workerData: { mode: "echo" } });
    const starting = expect(pool.start()).rejects.toBeInstanceOf(BotPoolUnavailable);
    await pool.close();

    await starting;
    await expect(pool.ask("a game", stateOf({ n: 1 }), "1", undefined)).rejects.toBeInstanceOf(BotPoolUnavailable);
  });
});
