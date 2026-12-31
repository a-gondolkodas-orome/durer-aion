import { registry } from "problem-bank/all";
import type { CompetitionConfig } from "schemas";
import { ADMIN_USER, requireAdmin } from "./admin_session";
import { openContentSources, type ContentSources } from "./database_sources";
import { CompetitionModel, TeamModel } from "./model";
import { configureTeamsRouter } from "./router";
import { startTestDatabase } from "./test_database";
import { startTestServer } from "./test_server";

// Over HTTP, as admin_session.test.ts serves its routes: koa-body needs a real
// multipart request. Against PGlite, since which competitions it takes is read
// from the Competitions table.

/** A competition held in code, the organisers'. */
const ORGANISERS_COMPETITION = "klmgbpb334--minta-teljes";
/** A competition another writer stored, as a teacher's is (#573). */
const AUTHORS_COMPETITION = "n3wc0mpet1--tanar-versenye";

let database: Awaited<ReturnType<typeof startTestDatabase>>;
let sources: ContentSources;

beforeAll(async () => {
  vi.stubEnv("BOT_CREDENTIALS", "bot-credentials-for-this-test");
  database = await startTestDatabase();
  sources = await openContentSources(database.teams, registry);
}, 30_000);

afterAll(async () => {
  await database?.stop();
  vi.unstubAllEnvs();
});

beforeEach(async () => {
  await database.reset();
});

/** The organisers' import of `text`, sent as a file named `filename`. */
async function importTeams(text: string, filename = "teams.tsv") {
  const server = await startTestServer(router => {
    configureTeamsRouter(router, database.teams, [], requireAdmin("pw"), sources);
  });
  try {
    const body = new FormData();
    body.append("file", new Blob([text]), filename);
    return await fetch(`${server.url}/team/admin/import`, {
      method: "PUT",
      headers: { authorization: `Basic ${btoa(`${ADMIN_USER}:pw`)}` },
      body,
    });
  } finally {
    await server.stop();
  }
}

const row = (competitionId: string) => `Teamname\tCompetition\tEmail\tOther\nAlpha\t${competitionId}\ta@b.com\tx\n`;

// The file's name is not asked: what it holds is read.
it.each([
  ["teams.tsv"],
  ["teams.csv"],
  ["csapatok.txt"],
])("PUT /team/admin/import of %s imports its team", async (filename) => {
  const response = await importTeams(row(ORGANISERS_COMPETITION), filename);

  expect(response.status).toBe(200);
  expect(await TeamModel.count()).toBe(1);
});

it("PUT /team/admin/import refuses a row naming another writer's competition, as one naming none", async () => {
  const organisers = await sources.competitionSource.getCompetition(ORGANISERS_COMPETITION);
  if (organisers === undefined) throw new Error(`${ORGANISERS_COMPETITION} is not in the code`);
  // The row's id is the one read back, whatever the body holds.
  const body: Omit<CompetitionConfig, "id"> = organisers;
  await CompetitionModel.create({ id: AUTHORS_COMPETITION, body, createdBy: "szerzo" });

  const response = await importTeams(row(AUTHORS_COMPETITION));

  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ successful: 0, failed: 1 });
  expect(await TeamModel.count()).toBe(0);
});
