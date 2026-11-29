import * as workerpool from "workerpool";
import type { State } from "boardgame.io";
import { STRATEGY_BUDGET_MS } from "game";
import type { StrategyAnswer } from "game";

/** How long a worker may take to answer one call before the pool gives up on
 *  it, in milliseconds (docs/ARCHITECTURE.md § *How the bot gets its turn*
 *  says why this multiple). */
export const STRATEGY_DEADLINE_MS = 20 * STRATEGY_BUDGET_MS;

/** What a bot worker offers the pool, by name: `ready` once its modules are
 *  loaded, and one strategy call. A match's state is plain JSON, so it
 *  survives the copy into the worker. */
export interface BotWorkerMethods {
  ready(): true;
  play(gameName: string, state: State, botID: string, setupData: unknown): StrategyAnswer<unknown>;
}

/** The pool gave up on a call: the worker missed the deadline or died. The
 *  message says which, in the words the match log takes. A strategy that
 *  throws is not this: its call rejects with the message it threw. */
export class StrategyWorkerFailure extends Error {
  override name = "StrategyWorkerFailure";
}

/** The pool is closed, so it ran nothing. Not the strategy's failure, so the
 *  transport does not note it on the match. */
export class BotPoolUnavailable extends Error {
  override name = "BotPoolUnavailable";
}

export interface BotPoolOptions {
  /** The worker's built file. */
  worker: string;
  size?: number;
  deadlineMs?: number;
  /** Handed to every worker; the suites' fixture workers read their part from it. */
  workerData?: unknown;
}

/** How long a worker past its deadline gets to clean up before workerpool
 *  terminates it. A strategy that loops never answers the request, so this is
 *  only the time its thread stays taken. */
const TERMINATE_GRACE_MS = 100;

/** A few warm workers that run the bots' strategies off the server's thread,
 *  each call under a deadline (docs/ARCHITECTURE.md § *How the bot gets its
 *  turn* says why). workerpool does the pooling: it queues a call until a
 *  worker is free, starts its deadline only once one takes it, and replaces a
 *  worker that misses it or crashes. This is the protocol, and the failures
 *  in the words the transport takes.
 *
 *  A standing hazard: workerpool does not catch `new Worker` throwing while it
 *  replaces a worker, which is then an uncaught exception. Only a thread the
 *  system refuses makes it throw there. */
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

  /** Resolves once every worker has loaded its modules, so the first call pays
   *  for none of it. Rejects if one fails to. One `ready` per worker: the pool
   *  hands concurrent calls to different idle workers. */
  async start(): Promise<void> {
    await Promise.all(Array.from({ length: this.size }, () =>
      this.settled(this.pool.exec<BotWorkerMethods["ready"]>("ready", []))));
  }

  /** Asks the strategy of `gameName` for the bot's next move. */
  ask(gameName: string, state: State, botID: string, setupData: unknown): Promise<StrategyAnswer<unknown>> {
    if (this.closed) return Promise.reject(new BotPoolUnavailable("The bot pool is closed."));
    const args: Parameters<BotWorkerMethods["play"]> = [gameName, state, botID, setupData];
    try {
      // workerpool posts a queued call only once a worker frees up, and a
      // post that throws then leaves the call pending and the worker taken for
      // ever. Cloning first fails the call here instead, as a post to an idle
      // worker would.
      structuredClone(args);
    } catch (error) {
      return Promise.reject(error instanceof Error ? error : new Error(String(error)));
    }
    // `timeout` is workerpool's own, on the promise `exec` returns: called on
    // a queued call, it starts the deadline when a worker takes the call.
    return this.settled(this.pool.exec<BotWorkerMethods["play"]>("play", args).timeout(this.deadlineMs));
  }

  /** Stops every worker; a call still out rejects as unavailable. */
  async close(): Promise<void> {
    this.closed = true;
    await this.pool.terminate(true);
  }

  /** workerpool's promise as a native one, its failures as ours. */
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
    // A worker that died: it threw outside a call, ran out of memory, or never
    // loaded. workerpool says which after a prefix of its own.
    if (error instanceof workerpool.TerminateError) {
      const why = error.message.replace(/^Workerpool Worker error: /, "");
      return new StrategyWorkerFailure(`crashed its worker (${why}), which was replaced`);
    }
    return error instanceof Error ? error : new Error(String(error));
  }
}
