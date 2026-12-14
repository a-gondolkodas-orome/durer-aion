import * as http from "node:http";
import type { AddressInfo } from "node:net";
import Koa from "koa";
import Router from "@koa/router";
import type { Server } from "boardgame.io";
import { registry } from "problem-bank/all";
import { ADMIN_USER, requireAdmin } from "./admin_session";
import { openContentSources } from "./database_sources";
import { IMAGE_DAILY_UPLOADS, IMAGE_MAX_BYTES, type ImageUploads } from "./image_upload";
import { configureTeamsRouter } from "./router";
import { startTestDatabase } from "./test_database";

// GET and POST /team/admin/images (#825), over HTTP against PGlite, with a
// store that keeps what it is given instead of S3.

const PASSWORD = "pw";
const PUBLIC_URL = "https://images.example/";
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);

let database: Awaited<ReturnType<typeof startTestDatabase>>;
const servers: http.Server[] = [];
let withUploads: number;
let withoutUploads: number;
let stored: { key: string, bytes: Uint8Array, contentType: string }[] = [];

async function serve(images?: ImageUploads): Promise<number> {
  const app = new Koa<Koa.DefaultState, Server.AppCtx>();
  // Koa would log the refusals under test.
  app.silent = true;
  app.context.db = database.db;
  const router = new Router<Koa.DefaultState, Server.AppCtx>();
  configureTeamsRouter(router, database.teams, [], requireAdmin(PASSWORD),
    await openContentSources(database.teams, registry), images);
  app.use(router.routes());
  const handle = app.callback();
  const server = http.createServer((req, res) => { void handle(req, res); }).listen(0, "127.0.0.1");
  servers.push(server);
  await new Promise(resolve => server.once("listening", resolve));
  return (server.address() as AddressInfo).port;
}

beforeAll(async () => {
  database = await startTestDatabase();
  withUploads = await serve({
    prefix: "dev/",
    teacherPrefix: "dev/teacher/",
    publicUrl: PUBLIC_URL,
    store: { put: async (key, bytes, contentType) => { stored.push({ key, bytes, contentType }); } },
  });
  withoutUploads = await serve(undefined);
}, 30_000);

afterAll(async () => {
  await Promise.all(servers.map(server => new Promise(resolve => server.close(resolve))));
  await database?.stop();
});

beforeEach(async () => {
  await database.reset();
  stored = [];
});

const admin = { authorization: `Basic ${btoa(`${ADMIN_USER}:${PASSWORD}`)}` };
const url = (port: number) => `http://127.0.0.1:${port}/team/admin/images`;

function form(...files: { bytes: Uint8Array, name: string, type?: string }[]): FormData {
  const body = new FormData();
  for (const { bytes, name, type } of files) body.append("file", new Blob([Buffer.from(bytes)], { type }), name);
  return body;
}

async function upload(body: FormData, port = withUploads) {
  const response = await fetch(url(port), { method: "POST", headers: admin, body });
  return { status: response.status, body: await response.json() as Record<string, unknown> };
}

describe("GET /team/admin/images", () => {
  it("says whether this server takes uploads, and how large", async () => {
    for (const [port, enabled] of [[withUploads, true], [withoutUploads, false]] as const) {
      const response = await fetch(url(port), { headers: admin });
      expect(await response.json()).toEqual({ enabled, maxBytes: IMAGE_MAX_BYTES });
    }
  });
});

describe("POST /team/admin/images", () => {
  it("stores the image under its hash and answers its public URL", async () => {
    const { status, body } = await upload(form({ bytes: PNG, name: "abra.png", type: "image/png" }));
    expect(status).toBe(200);
    expect(stored).toHaveLength(1);
    expect(stored[0].key).toMatch(/^dev\/[0-9a-f]{32}\.png$/);
    expect(stored[0].contentType).toBe("image/png");
    expect(body).toEqual({ url: `${PUBLIC_URL}${stored[0].key}` });
  });

  it("reads the kind from the bytes, not the name or declared type", async () => {
    const { status } = await upload(form({ bytes: PNG, name: "abra.svg", type: "image/svg+xml" }));
    expect(status).toBe(200);
    expect(stored[0].key).toMatch(/\.png$/);
  });

  it("refuses without the login", async () => {
    const response = await fetch(url(withUploads), { method: "POST", body: form({ bytes: PNG, name: "a.png" }) });
    expect(response.status).toBe(401);
    expect(stored).toEqual([]);
  });

  it("refuses on a server without uploads", async () => {
    expect(await upload(form({ bytes: PNG, name: "a.png" }), withoutUploads))
      .toMatchObject({ status: 404, body: { code: "IMAGE_UPLOAD_OFF" } });
  });

  it("refuses no file, and two", async () => {
    expect(await upload(new FormData())).toMatchObject({ status: 400, body: { code: "IMAGE_NO_FILE" } });
    expect(await upload(form({ bytes: PNG, name: "a.png" }, { bytes: PNG, name: "b.png" })))
      .toMatchObject({ status: 400, body: { code: "IMAGE_MULTIPLE_FILES" } });
    expect(stored).toEqual([]);
  });

  it("refuses an image over the limit", async () => {
    const large = new Uint8Array(IMAGE_MAX_BYTES + 1);
    large.set(PNG);
    expect(await upload(form({ bytes: large, name: "a.png" }))).toMatchObject({ status: 413, body: { code: "IMAGE_TOO_LARGE" } });
    expect(stored).toEqual([]);
  });

  it("refuses what is no image it takes", async () => {
    const pdf = new TextEncoder().encode("%PDF-1.7 ...");
    expect(await upload(form({ bytes: pdf, name: "a.png", type: "image/png" })))
      .toMatchObject({ status: 415, body: { code: "IMAGE_UNSUPPORTED_TYPE" } });
  });

  it("refuses an SVG with a script", async () => {
    const svg = new TextEncoder().encode("<svg><script>alert(1)</script></svg>");
    expect(await upload(form({ bytes: svg, name: "a.svg" }))).toMatchObject({ status: 400, body: { code: "IMAGE_UNSAFE_SVG" } });
    expect(stored).toEqual([]);
  });

  it("refuses past the daily limit, counting uploads older than a day out", async () => {
    const now = Date.now();
    for (let i = 0; i < IMAGE_DAILY_UPLOADS; i++) {
      await database.teams.recordImageUpload(`dev/${i}.png`, 10, new Date(now - 60_000));
    }
    expect(await upload(form({ bytes: PNG, name: "a.png" }))).toMatchObject({ status: 429, body: { code: "IMAGE_DAILY_LIMIT" } });

    await database.reset();
    for (let i = 0; i < IMAGE_DAILY_UPLOADS; i++) {
      await database.teams.recordImageUpload(`dev/${i}.png`, 10, new Date(now - 25 * 60 * 60 * 1000));
    }
    expect((await upload(form({ bytes: PNG, name: "a.png" }))).status).toBe(200);
  });

  it("counts each upload toward the limit, the same file twice included", async () => {
    await upload(form({ bytes: PNG, name: "a.png" }));
    await upload(form({ bytes: PNG, name: "a.png" }));
    expect(await database.teams.imageUploadsSince(new Date(Date.now() - 60_000)))
      .toEqual({ count: 2, bytes: 2 * PNG.length });
    expect(stored[0].key).toBe(stored[1].key);
  });
});
