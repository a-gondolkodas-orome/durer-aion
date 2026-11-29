import { join } from "node:path";
import type { State } from "boardgame.io";
import { BotPool, BotPoolUnavailable, StrategyWorkerFailure } from "./bot_pool";
import type { BotPoolOptions } from "./bot_pool";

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

  // A regression test: a call that could not be posted left the worker free
  // but the next call queued beside it, until another worker answered.
  it("hands the next call to a worker a call could not be posted to", async () => {
    const finished: string[] = [];
    const quick = ask({ n: 1, sleepMs: 50 });
    const slow = ask({ n: 2, sleepMs: SLOW_MS }).then(() => finished.push("slow"));
    const notPosted = ask({ n: 3, notData: () => 1 });
    const next = ask({ n: 4 }).then(() => finished.push("next"));

    await quick;
    await expect(notPosted).rejects.toThrow(/could not be cloned/);
    await Promise.all([slow, next]);
    expect(finished).toStrictEqual(["next", "slow"]);
  });
});

describe("the bot pool, when a replacement worker cannot load", () => {
  // loads[0] counts the workers that started loading; loads[1] is 1 while
  // they fail to (fixtures/strategy_worker.mjs).
  const loads = new Int32Array(new SharedArrayBuffer(8));
  let pool: BotPool;

  beforeEach(async () => {
    Atomics.store(loads, 0, 0);
    Atomics.store(loads, 1, 0);
    pool = new BotPool({ worker: FIXTURE, deadlineMs: DEADLINE_MS, workerData: { mode: "echo", loads } });
    await pool.start();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(async () => {
    await pool.close();
  });

  const ask = (G: Record<string, unknown>) => pool.ask("a game", stateOf(G), "1", undefined);
  const settled = () => new Promise(resolve => setTimeout(resolve, 200));

  // A regression test: each failed load started the next, for ever.
  it("does not retry a failed load on its own, fails calls once no worker is left, and refills on a call", async () => {
    Atomics.store(loads, 1, 1);
    await expect(ask({ crash: true })).rejects.toBeInstanceOf(StrategyWorkerFailure);
    await settled();
    const afterFirstCrash = Atomics.load(loads, 0);
    await settled();
    expect(Atomics.load(loads, 0)).toBe(afterFirstCrash);

    await expect(ask({ crash: true })).rejects.toBeInstanceOf(StrategyWorkerFailure);
    await expect(ask({ n: 1 })).rejects.toThrow(new BotPoolUnavailable("The bot pool found no worker to run on."));

    Atomics.store(loads, 1, 0);
    expect((await ask({ n: 2 })).move).toStrictEqual([[2], "echo"]);
  });
});

describe("the bot pool, when a replacement worker cannot be created", () => {
  // A regression test: `new Worker` throwing inside the `exit` listener that
  // replaces a crashed worker was an uncaught exception, and took the server
  // down. Data it cannot clone makes the constructor throw, as a thread the
  // system refuses does.
  it("fails the replacement as a failed load, and keeps serving from the worker it has", async () => {
    const options: BotPoolOptions = { worker: FIXTURE, deadlineMs: DEADLINE_MS, workerData: { mode: "echo" } };
    const pool = new BotPool(options);
    await pool.start();
    onTestFinished(() => pool.close());
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    options.workerData = { mode: "echo", uncloneable: () => 1 };
    const ask = (G: Record<string, unknown>) => pool.ask("a game", stateOf(G), "1", undefined);

    await expect(ask({ crash: true })).rejects.toBeInstanceOf(StrategyWorkerFailure);
    await vi.waitFor(() => {
      expect(errors).toHaveBeenCalledWith("A replacement bot worker failed to start:", expect.anything());
    });

    expect((await ask({ n: 1 })).move).toStrictEqual([[1], "echo"]);
  });
});

describe("the bot pool, closed", () => {
  // A regression test: a worker still loading when the pool closed left
  // `start` waiting for ever.
  it("settles a start it closes before, and rejects calls as unavailable", async () => {
    const pool = new BotPool({ worker: FIXTURE, deadlineMs: DEADLINE_MS, workerData: { mode: "echo" } });
    const starting = expect(pool.start()).rejects.toThrow("The bot pool closed while a worker loaded.");
    await pool.close();

    await starting;
    await expect(pool.ask("a game", stateOf({ n: 1 }), "1", undefined)).rejects.toBeInstanceOf(BotPoolUnavailable);
  });
});
