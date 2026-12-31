import * as http from "node:http";
import type { AddressInfo } from "node:net";
import Koa from "koa";
import Router from "@koa/router";
import type { Server } from "boardgame.io";

type AppRouter = Router<Koa.DefaultState, Server.AppCtx>;

export type TestServer = Awaited<ReturnType<typeof startTestServer>>;

/**
 * The routes `mount` puts on a router, served over HTTP on a free loopback port.
 * `context` is what the real server's app gives every route, such as the match
 * store under `db`. Whoever starts one stops it.
 */
export async function startTestServer(
  mount: (router: AppRouter) => void | Promise<void>,
  context: Partial<Server.AppCtx> & Record<string, unknown> = {},
) {
  const app = new Koa<Koa.DefaultState, Server.AppCtx>();
  // Koa logs the errors it answers with, and a suite that logs fails. A refusal
  // is usually what a test asks for, and it reads the status itself.
  app.silent = true;
  Object.assign(app.context, context);
  const router: AppRouter = new Router<Koa.DefaultState, Server.AppCtx>();
  await mount(router);
  app.use(router.routes());
  const handle = app.callback();
  const server = http.createServer((req, res) => { void handle(req, res); }).listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  return {
    /** Without a trailing slash, so that a path follows it directly. */
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    /** To read back which routes were mounted. */
    router,
    stop: async () => { await new Promise(resolve => server.close(resolve)); },
  };
}
