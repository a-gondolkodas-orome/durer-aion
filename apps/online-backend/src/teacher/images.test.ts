import { registry } from "problem-bank/all";
import { ADMIN_USER, requireAdmin } from "../server/admin_session";
import { openContentSources } from "../server/database_sources";
import { IMAGE_DAILY_BYTES, IMAGE_PUBLIC_URL, type ImageUploads } from "../server/image_upload";
import { ImageUploadModel } from "../server/model";
import { startTestDatabase } from "../server/test_database";
import { startTestServer, type TestServer } from "../server/test_server";
import { IMAGE_TEACHER_DAILY_BYTES, teacherImagePrefix } from "./editing";
import { teacherAuthor } from "./model";
import { configureTeacherAccounts } from "./routes";

// GET and POST /teacher/images over HTTP against PGlite: a teacher's image
// goes to the teachers' folder, recorded as theirs, within a daily limit of their own.

const PASSWORD = "pw";
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
const admin = { authorization: `Basic ${btoa(`${ADMIN_USER}:${PASSWORD}`)}`, "content-type": "application/json" };

let database: Awaited<ReturnType<typeof startTestDatabase>>;
const servers: TestServer[] = [];
let server: string;
let stored: { key: string, bytes: Uint8Array, contentType: string }[] = [];

const store: ImageUploads["store"] = { put: async (key, bytes, contentType) => { stored.push({ key, bytes, contentType }); } };

async function serve(images: ImageUploads): Promise<string> {
  const server = await startTestServer(async router => {
    await configureTeacherAccounts(router, database.teams, await openContentSources(database.teams, registry),
      requireAdmin(PASSWORD), images);
  });
  servers.push(server);
  return server.url;
}

beforeAll(async () => {
  database = await startTestDatabase();
  server = await serve({ prefix: "dev/", store });
}, 30_000);

afterAll(async () => {
  await Promise.all(servers.map(server => server.stop()));
  await database?.stop();
});

beforeEach(async () => {
  await database.reset();
  stored = [];
});

const url = (path: string) => `${server}${path}`;

/** A teacher issued a link and logged in with it. */
async function teacher(name: string) {
  const issued = await fetch(url("/team/admin/teachers"), { method: "POST", headers: admin, body: JSON.stringify({ name }) });
  const { teacher: { id }, token } = await issued.json() as { teacher: { id: string }, token: string };
  const login = await fetch(url("/teacher/login"),
    { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }) });
  const cookie = login.headers.get("set-cookie")?.split(";")[0] ?? "";
  return {
    id,
    status: async () => await (await fetch(url("/teacher/images"), { headers: { cookie } })).json(),
    upload: async () => {
      const body = new FormData();
      body.append("file", new Blob([Buffer.from(PNG)]), "a.png");
      const response = await fetch(url("/teacher/images"), { method: "POST", headers: { cookie }, body });
      return { status: response.status, body: await response.json() as Record<string, unknown> };
    },
  };
}

it("keeps teachers' folder beside problems/, and inside any other prefix", () => {
  expect(teacherImagePrefix("problems/")).toBe("teacher/");
  expect(teacherImagePrefix("dev/")).toBe("dev/teacher/");
});

it("records a teacher's image as theirs, under a key that does not name them, and answers its URL", async () => {
  const anna = await teacher("Anna");
  expect(await anna.status()).toEqual({ enabled: true });
  const { status, body } = await anna.upload();
  expect(status).toBe(200);
  expect(stored[0].key).toMatch(/^dev\/teacher\/[0-9a-f]{32}\.png$/);
  expect(await ImageUploadModel.findAll({ attributes: ["key", "createdBy"], raw: true }))
    .toEqual([{ key: stored[0].key, createdBy: teacherAuthor(anna.id) }]);
  expect(body).toEqual({ url: `${IMAGE_PUBLIC_URL}${stored[0].key}` });
});

it("refuses a teacher past their own daily limit, and not another teacher", async () => {
  const anna = await teacher("Anna");
  const bea = await teacher("Bea");
  await database.teams.recordImageUpload("dev/teacher/a.png", IMAGE_TEACHER_DAILY_BYTES, teacherAuthor(anna.id));
  expect(await anna.upload()).toMatchObject({ status: 429, body: { code: "IMAGE_DAILY_LIMIT" } });
  expect((await bea.upload()).status).toBe(200);
});

it("refuses a teacher past the server's daily limit, which the organisers' uploads count toward", async () => {
  const anna = await teacher("Anna");
  await database.teams.recordImageUpload("dev/a.png", IMAGE_DAILY_BYTES, null);
  expect(await anna.upload()).toMatchObject({ status: 429, body: { code: "IMAGE_DAILY_LIMIT" } });
});
