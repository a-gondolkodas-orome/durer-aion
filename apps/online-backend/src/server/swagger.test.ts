import { readFileSync } from "node:fs";
import { join } from "node:path";
import Koa from "koa";
import Router from "@koa/router";
import type { Server } from "boardgame.io";
import { parse } from "yaml";
import type { TeamsRepository } from "./db";
import { requireAdmin } from "./admin_session";
import { configureTeamsRouter } from "./router";
import { registry } from "problem-bank/all";
import { API_ERROR_CODES } from "schemas";

// swagger.yaml is written by hand; this is what keeps its route list honest.
// It checks which routes exist and their path parameters, not the shapes of
// what they answer.

const HTTP_METHODS = ["get", "put", "post", "delete", "patch", "options", "head"];

interface Operation { parameters?: { in: string; name: string }[] }
interface Spec {
  paths: Record<string, Record<string, Operation>>;
  components: { schemas: { ApiError: { properties: { code: { enum: string[] } } } } };
}

const spec = parse(readFileSync(join(__dirname, "..", "..", "swagger.yaml"), "utf8")) as Spec;

function servedRoutes() {
  const router = new Router<Koa.DefaultState, Server.AppCtx>();
  // With uploads, since a server without them has no POST /team/admin/images.
  const images = { prefix: "dev/", teacherPrefix: "dev/teacher/", store: { put: () => Promise.resolve() } };
  configureTeamsRouter(router, {} as TeamsRepository, [], requireAdmin("unused"), registry, images);
  return router.stack.flatMap(layer => layer.methods
    // koa-router adds HEAD to every GET
    .filter(method => method !== "HEAD")
    .map(method => `${method} ${layer.path.replace(/:(\w+)/g, "{$1}")}`));
}

function documentedRoutes() {
  return Object.entries(spec.paths).flatMap(([path, item]) => Object.keys(item)
    .filter(key => HTTP_METHODS.includes(key))
    .map(method => `${method.toUpperCase()} ${path}`));
}

describe("swagger.yaml", () => {
  it("documents exactly the routes the router serves", () => {
    expect(documentedRoutes().sort()).toEqual(servedRoutes().sort());
  });

  it("declares each path parameter its path names", () => {
    for (const [path, item] of Object.entries(spec.paths)) {
      const inPath = [...path.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort();
      for (const method of Object.keys(item).filter(key => HTTP_METHODS.includes(key))) {
        const declared = (item[method].parameters ?? [])
          .filter(parameter => parameter.in === "path")
          .map(parameter => parameter.name)
          .sort();
        expect(declared, `${method.toUpperCase()} ${path}`).toEqual(inPath);
      }
    }
  });

  it("lists the error codes the server answers with", () => {
    expect(spec.components.schemas.ApiError.properties.code.enum).toEqual([...API_ERROR_CODES]);
  });
});
