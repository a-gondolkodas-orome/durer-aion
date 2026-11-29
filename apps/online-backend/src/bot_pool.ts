import { Worker } from "node:worker_threads";
import type { State } from "boardgame.io";
import { STRATEGY_BUDGET_MS } from "game";
import type { StrategyAnswer } from "game";

/** How long a worker may take to answer one call before the pool gives up on
 *  it, in milliseconds (docs/ARCHITECTURE.md § *How the bot gets its turn*
 *  says why this multiple). */
export const STRATEGY_DEADLINE_MS = 20 * STRATEGY_BUDGET_MS;

/** What the pool posts a worker: one call of a game's strategy. A match's
 *  state is plain JSON, so it survives the copy into the worker. */
export interface StrategyRequest {
  id: number;
  gameName: string;
  state: State;
  botID: string;
  setupData: unknown;
}

/** What a worker posts back: `ready` once its modules are loaded, then one
 *  answer per request, or the message its strategy threw. */
export type WorkerMessage =
  | { type: "ready" }
  | { type: "answer"; id: number; answer: StrategyAnswer<unknown> }
  | { type: "threw"; id: number; message: string };

/** The pool gave up on a call: the worker missed the deadline or died. The
 *  message says which, in the words the match log takes. A strategy that
 *  throws is not this: its call rejects with the message it threw. */
export class StrategyWorkerFailure extends Error {
  override name = "StrategyWorkerFailure";
}

/** The pool could not run a call at all: no worker would load, or the pool
 *  closed. Not the strategy's failure, so the transport does not note it on
 *  the match; the turn waits for the next sync to ask again. */
export class BotPoolUnavailable extends Error {
  override name = "BotPoolUnavailable";
}

export interface BotPoolOptions {
  /** The worker's built file, as a path or a file URL. */
  worker: string | URL;
  size?: number;
  deadlineMs?: number;
  /** Handed to every worker; the suites' fixture workers read their part from it. */
  workerData?: unknown;
}

interface Call {
  request: Omit<StrategyRequest, "id">;
  resolve: (answer: StrategyAnswer<unknown>) => void;
  reject: (error: Error) => void;
}

interface Slot {
  worker: Worker;
  ready: boolean;
  busy?: { id: number; call: Call; timer: NodeJS.Timeout };
}

/** A few warm workers that run the bots' strategies off the server's thread,
 *  each call under a deadline (docs/ARCHITECTURE.md § *How the bot gets
 *  its turn* says why). A worker that
 *  misses it is terminated and replaced; a call waits for a free worker, and
 *  its deadline runs from when one takes it. */
export class BotPool {
  private readonly slots = new Set<Slot>();
  private readonly waiting: Call[] = [];
  private nextId = 0;
  private closed = false;
  private readonly size: number;
  private readonly deadlineMs: number;

  constructor(private readonly options: BotPoolOptions) {
    this.size = options.size ?? 2;
    this.deadlineMs = options.deadlineMs ?? STRATEGY_DEADLINE_MS;
  }

  /** Starts the workers and resolves once each has loaded its modules, so the
   *  first call pays for none of it. Rejects if one dies first. */
  async start(): Promise<void> {
    await Promise.all(Array.from({ length: this.size }, () => this.spawn()));
  }

  /** Asks the strategy of `gameName` for the bot's next move. */
  ask(gameName: string, state: State, botID: string, setupData: unknown): Promise<StrategyAnswer<unknown>> {
    if (this.closed) return Promise.reject(new BotPoolUnavailable("The bot pool is closed."));
    return new Promise((resolve, reject) => {
      this.waiting.push({ request: { gameName, state, botID, setupData }, resolve, reject });
      // A worker that failed to load is not retried on its own (`replace`): a
      // call tops the pool up, so a broken worker costs one load per call, and
      // the pool refills once loading works again.
      // Counted, not `while` below size: a worker that cannot be created
      // adds no slot.
      for (let missing = this.size - this.slots.size; missing > 0; missing--) this.replace();
      this.dispatch();
    });
  }

  /** Stops every worker; a call still out rejects. */
  async close(): Promise<void> {
    this.closed = true;
    const slots = [...this.slots];
    this.slots.clear();
    for (const call of this.waiting.splice(0)) call.reject(new BotPoolUnavailable("The bot pool closed."));
    await Promise.all(slots.map(slot => {
      this.settle(slot)?.reject(new BotPoolUnavailable("The bot pool closed while the strategy was thinking."));
      return slot.worker.terminate();
    }));
  }

  private spawn(): Promise<void> {
    const worker = new Worker(this.options.worker, { workerData: this.options.workerData });
    const slot: Slot = { worker, ready: false };
    this.slots.add(slot);
    return new Promise((resolve, reject) => {
      worker.on("message", (message: WorkerMessage) => {
        if (message.type === "ready") {
          slot.ready = true;
          resolve();
          this.dispatch();
          return;
        }
        if (slot.busy?.id !== message.id) return;
        const call = this.settle(slot);
        if (message.type === "answer") call?.resolve(message.answer);
        else call?.reject(new Error(message.message));
        this.dispatch();
      });
      // A reply this thread could not deserialize: the strategy answered,
      // but with nothing the pool can play.
      worker.on("messageerror", (error: Error) => {
        this.settle(slot)?.reject(new StrategyWorkerFailure(`answered with a message that could not be read (${error.message})`));
        this.dispatch();
      });
      // A worker that threw outside a strategy call, or ran out of memory, is
      // gone: `error` comes before `exit`, and `exit` alone after process.exit().
      let crash: string | undefined;
      worker.on("error", (error: Error) => { crash = error.message; });
      worker.on("exit", (code: number) => {
        const why = crash ?? `exit code ${code}`;
        // One that never loaded is its starter's to handle, even once `close`
        // has dropped it, or `start` would never settle: replacing it here
        // would load, fail and replace for ever.
        if (!slot.ready) {
          this.slots.delete(slot);
          reject(new Error(this.closed ? "The bot pool closed while a worker loaded." : `A bot worker died while it loaded: ${why}.`));
          return;
        }
        if (!this.slots.delete(slot)) return;
        this.settle(slot)?.reject(new StrategyWorkerFailure(`crashed its worker (${why}), which was replaced`));
        this.replace();
      });
    });
  }

  /** A new worker for one that is gone. Calls queue until it is ready; if it
   *  fails to load, it is not retried until the next call, and once no worker
   *  is left, loaded or loading, the queued calls fail rather than wait for
   *  ever, each match's queue behind them. */
  private replace(): void {
    if (this.closed) return;
    // `new Worker` can throw before `spawn` returns, out of the timer or the
    // `exit` listener that called this, where nothing would catch it. It throws
    // before the slot is added, so it fails as a load that never started.
    let started: Promise<void>;
    try {
      started = this.spawn();
    } catch (error) {
      started = Promise.reject(error);
    }
    started.catch((error: unknown) => {
      if (this.closed) return;
      console.error("A replacement bot worker failed to start:", error);
      if (this.slots.size > 0) return;
      for (const call of this.waiting.splice(0)) {
        call.reject(new BotPoolUnavailable("The bot pool found no worker to run on."));
      }
    });
  }

  /** Frees the slot, and hands back the call it held. */
  private settle(slot: Slot): Call | undefined {
    const busy = slot.busy;
    if (busy === undefined) return undefined;
    clearTimeout(busy.timer);
    slot.busy = undefined;
    return busy.call;
  }

  private dispatch(): void {
    while (this.waiting.length > 0) {
      const slot = [...this.slots].find(({ ready, busy }) => ready && busy === undefined);
      if (slot === undefined) return;
      const call = this.waiting.shift() as Call;
      const id = this.nextId++;
      const request: StrategyRequest = { id, ...call.request };
      try {
        slot.worker.postMessage(request);
      } catch (error) {
        // A state that is not plain data: the worker never saw it, so it is
        // still free for the next call.
        call.reject(error instanceof Error ? error : new Error(String(error)));
        continue;
      }
      // After the post, as no answer can arrive before this returns.
      const timer = setTimeout(() => {
        // The loop or the slow search goes on in the worker; only ending it
        // gets the thread back.
        this.slots.delete(slot);
        void slot.worker.terminate();
        this.settle(slot)?.reject(
          new StrategyWorkerFailure(`missed its ${this.deadlineMs} ms deadline, and its worker was replaced`));
        this.replace();
      }, this.deadlineMs);
      slot.busy = { id, call, timer };
    }
  }
}
