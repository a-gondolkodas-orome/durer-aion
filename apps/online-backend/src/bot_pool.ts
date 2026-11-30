import * as workerpool from "workerpool";
import type { State } from "boardgame.io";
import { STRATEGY_BUDGET_MS } from "game";
import type { StrategyAnswer } from "game";

/** The most one call may take, in ms (docs/ARCHITECTURE.md § *How the bot
 *  gets its turn*). */
export const STRATEGY_DEADLINE_MS = 20 * STRATEGY_BUDGET_MS;

/** What a bot worker offers the pool. */
export interface BotWorkerMethods {
  ready(): true;
  play(gameName: string, state: State, botID: string, setupData: unknown): StrategyAnswer<unknown>;
}

/** The worker missed the deadline or died, worded for the match log. A
 *  strategy that throws rejects with its own error instead. */
export class StrategyWorkerFailure extends Error {
  override name = "StrategyWorkerFailure";
}

/** The pool is closed: not the strategy's failure, so not noted on the match. */
export class BotPoolUnavailable extends Error {
  override name = "BotPoolUnavailable";
}

export interface BotPoolOptions {
  /** The worker's built file. */
  worker: string;
  size?: number;
  deadlineMs?: number;
  /** Handed to every worker; the suites' fixture reads it. */
  workerData?: unknown;
}

/** How long a worker past its deadline has before it is killed. */
const TERMINATE_GRACE_MS = 100;

/** Warm workers that run the bots' strategies off the server's thread, under
 *  a deadline (docs/ARCHITECTURE.md § *How the bot gets its turn*). workerpool
 *  queues, times and replaces; this adds warm-up and the failures' wording.
 *
 *  A standing hazard: workerpool does not catch `new Worker` throwing as it
 *  replaces a worker, an uncaught exception; only a refused thread does that. */
export class BotPool {
  private readonly pool: workerpool.Pool;
  private readonly size: number;
  private readonly deadlineMs: number;
  private closed = false;

  constructor(options: BotPoolOptions) {
    this.size = options.size ?? 2;
    this.deadlineMs = options.deadlineMs ?? STRATEGY_DEADLINE_MS;
    this.pool = workerpool.pool(options.worker, {
      minWorkers: this.size,
      maxWorkers: this.size,
      workerType: "thread",
      workerTerminateTimeout: TERMINATE_GRACE_MS,
      workerThreadOpts: { workerData: options.workerData },
    });
  }

  /** Resolves once every worker has loaded; one `ready` lands on each. */
  async start(): Promise<void> {
    await Promise.all(Array.from({ length: this.size }, () =>
      this.settled(this.pool.exec<BotWorkerMethods["ready"]>("ready", []))));
  }

  /** Asks the strategy of `gameName` for the bot's next move. */
  ask(gameName: string, state: State, botID: string, setupData: unknown): Promise<StrategyAnswer<unknown>> {
    if (this.closed) return Promise.reject(new BotPoolUnavailable("The bot pool is closed."));
    const args: Parameters<BotWorkerMethods["play"]> = [gameName, state, botID, setupData];
    try {
      // A queued call whose post throws hangs for ever in workerpool, its
      // worker taken: fail it here instead.
      structuredClone(args);
    } catch (error) {
      return Promise.reject(error instanceof Error ? error : new Error(String(error)));
    }
    // workerpool's `timeout` starts when a worker takes the call, not at queueing.
    return this.settled(this.pool.exec<BotWorkerMethods["play"]>("play", args).timeout(this.deadlineMs));
  }

  /** Stops every worker; a call still out rejects as unavailable. */
  async close(): Promise<void> {
    this.closed = true;
    await this.pool.terminate(true);
  }

  private settled<T>(call: PromiseLike<T>): Promise<T> {
    return Promise.resolve(call).catch((error: unknown) => {
      throw this.failure(error);
    });
  }

  private failure(error: unknown): Error {
    if (this.closed) return new BotPoolUnavailable("The bot pool closed while the strategy was thinking.");
    if (error instanceof workerpool.Promise.TimeoutError) {
      return new StrategyWorkerFailure(`missed its ${this.deadlineMs} ms deadline, and its worker was replaced`);
    }
    // A worker that died: threw outside a call, ran out of memory, or never loaded.
    if (error instanceof workerpool.TerminateError) {
      const why = error.message.replace(/^Workerpool Worker error: /, "");
      return new StrategyWorkerFailure(`crashed its worker (${why}), which was replaced`);
    }
    return error instanceof Error ? error : new Error(String(error));
  }
}
