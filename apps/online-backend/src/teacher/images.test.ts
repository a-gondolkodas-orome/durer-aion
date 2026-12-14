import * as http from "node:http";
import type { AddressInfo } from "node:net";
import Koa from "koa";
import Router from "@koa/router";
import type { Server } from "boardgame.io";
import { registry } from "problem-bank/all";
import { ADMIN_USER, requireAdmin } from "../server/admin_session";
import { openContentSources } from "../server/database_sources";
import {
  IMAGE_DAILY_UPLOADS, IMAGE_MAX_BYTES, IMAGE_TEACHER_DAILY_UPLOADS, type ImageUploads,
} from "../server/image_upload";
import { startTestDatabase } from "../server/test_database";
import { configureTeacherAccounts } from "./routes";

// GET and POST /teacher/images over HTTP against PGlite: a teacher's image
// goes to a folder of their id, within a daily limit of their own, and only on
// a server that names a folder for teachers.

const PASSWORD = "pw";
const PUBLIC_URL = "https://images.example/";
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
const admin = { authorization: `Basic ${btoa(`${ADMIN_USER}:${PASSWORD}`)}`, "content-type": "application/json" };

let database: Awaited<ReturnType<typeof startTestDatabase>>;
const servers: http.Server[] = [];
let withTeacherFolder: number;
let withoutTeacherFolder: number;
let stored: { key: string, bytes: Uint8Array, contentType: string }[] = [];

const store: ImageUploads["store"] = { put: async (key, bytes, contentType) => { stored.push({ key, bytes, contentType }); } };

async function serve(images: ImageUploads): Promise<number> {
  const app = new Koa<Koa.DefaultState, Server.AppCtx>();
  // Koa would log the refusals under test.
  app.silent = true;
  const router = new Router<Koa.DefaultState, Server.AppCtx>();
  await configureTeacherAccounts(router, database.teams, await openContentSources(database.teams, registry),
    requireAdmin(PASSWORD), images);
  app.use(router.routes());
  const handle = app.callback();
  const server = http.createServer((req, res) => { void handle(req, res); }).listen(0, "127.0.0.1");
  servers.push(server);
  await new Promise(resolve => server.once("listening", resolve));
  return (server.address() as AddressInfo).port;
}

beforeAll(async () => {
  database = await startTestDatabase();
  withTeacherFolder = await serve({ prefix: "dev/", teacherPrefix: "dev/teacher/", publicUrl: PUBLIC_URL, store });
  withoutTeacherFolder = await serve({ prefix: "admin/", publicUrl: PUBLIC_URL, store });
}, 30_000);

afterAll(async () => {
  await Promise.all(servers.map(server => new Promise(resolve => server.close(resolve))));
  await database?.stop();
});

beforeEach(async () => {
  await database.reset();
  stored = [];
});

const url = (port: number, path: string) => `http://127.0.0.1:${port}${path}`;

/** A teacher issued a link and logged in with it, on the server at `port`. */
async function teacher(name: string, port = withTeacherFolder) {
  const issued = await fetch(url(port, "/team/admin/teachers"), { method: "POST", headers: admin, body: JSON.stringify({ name }) });
  const { teacher: { id }, token } = await issued.json() as { teacher: { id: string }, token: string };
  const login = await fetch(url(port, "/teacher/login"),
    { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }) });
  const cookie = login.headers.get("set-cookie")?.split(";")[0] ?? "";
  return {
    id,
    status: async () => await (await fetch(url(port, "/teacher/images"), { headers: { cookie } })).json(),
    upload: async (bytes = PNG) => {
      const body = new FormData();
      body.append("file", new Blob([Buffer.from(bytes)]), "a.png");
      const response = await fetch(url(port, "/teacher/images"), { method: "POST", headers: { cookie }, body });
      return { status: response.status, body: await response.json() as Record<string, unknown> };
    },
  };
}

it("puts a teacher's image in a folder of their id, and answers its URL", async () => {
  const anna = await teacher("Anna");
  expect(await anna.status()).toEqual({ enabled: true, maxBytes: IMAGE_MAX_BYTES });
  const { status, body } = await anna.upload();
  expect(status).toBe(200);
  expect(stored[0].key).toMatch(new RegExp(`^dev/teacher/${anna.id}/[0-9a-f]{32}\\.png$`));
  expect(body).toEqual({ url: `${PUBLIC_URL}${stored[0].key}` });
});

it("checks the image as the organisers' route does", async () => {
  const anna = await teacher("Anna");
  const svg = new TextEncoder().encode("<svg><script>alert(1)</script></svg>");
  expect(await anna.upload(svg)).toMatchObject({ status: 400, body: { code: "IMAGE_UNSAFE_SVG" } });
  expect(stored).toEqual([]);
});

it("takes nothing without a teacher's login", async () => {
  const body = new FormData();
  body.append("file", new Blob([Buffer.from(PNG)]), "a.png");
  const response = await fetch(url(withTeacherFolder, "/teacher/images"), { method: "POST", body });
  expect(response.status).toBe(401);
  expect(stored).toEqual([]);
});

it("takes nothing from teachers on a server that names no folder for them", async () => {
  const anna = await teacher("Anna", withoutTeacherFolder);
  expect(await anna.status()).toEqual({ enabled: false, maxBytes: IMAGE_MAX_BYTES });
  expect(await anna.upload()).toMatchObject({ status: 404, body: { code: "IMAGE_UPLOAD_OFF" } });
  expect(stored).toEqual([]);
});

it("refuses a teacher past their own daily limit, and not another teacher", async () => {
  const anna = await teacher("Anna");
  const bea = await teacher("Bea");
  for (let i = 0; i < IMAGE_TEACHER_DAILY_UPLOADS; i++) {
    await database.teams.recordImageUpload(`dev/teacher/${anna.id}/${i}.png`, 10, new Date());
  }
  expect(await anna.upload()).toMatchObject({ status: 429, body: { code: "IMAGE_DAILY_LIMIT" } });
  expect((await bea.upload()).status).toBe(200);
});

it("refuses a teacher past the server's daily limit, which the organisers' uploads count toward", async () => {
  const anna = await teacher("Anna");
  for (let i = 0; i < IMAGE_DAILY_UPLOADS; i++) {
    await database.teams.recordImageUpload(`dev/${i}.png`, 10, new Date());
  }
  expect(await anna.upload()).toMatchObject({ status: 429, body: { code: "IMAGE_DAILY_LIMIT" } });
});
