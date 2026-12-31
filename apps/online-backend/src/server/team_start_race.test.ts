import { GameRelay, gameWrapper } from "game";
import { MyGameWrappers } from "game/strategy";
import { strategyGameName } from "schemas";
import { registry } from "problem-bank/all";
import { requireAdmin } from "./admin_session";
import { configureTeamsRouter } from "./router";
import { TEAM_COOKIE } from "./team_session";
import { startTestDatabase } from "./test_database";
import { startTestServer, type TestServer } from "./test_server";

// The start routes check the team and write it several awaits apart, so only
// overlapping requests show whether the check holds. Regression: both used to
// answer 200, each leaving a match.

const TEAM_ID = "8eae8669-125c-42e5-8b49-89afbac31679";

let database: Awaited<ReturnType<typeof startTestDatabase>>;
const COMPETITION_ID = "klmgbpb334--minta-teljes";
let server: TestServer;

beforeAll(async () => {
  vi.stubEnv("BOT_CREDENTIALS", "bot-credentials-for-this-test");
  database = await startTestDatabase();
  server = await startTestServer(router => {
    configureTeamsRouter(router, database.teams, [
      GameRelay,
      { ...gameWrapper(MyGameWrappers["minta-ketkupac"]()), name: strategyGameName("minta-ketkupac") },
    ], requireAdmin("unused-here"), registry);
  }, { db: database.db });
}, 30_000);

afterAll(async () => {
  await server?.stop();
  await database?.stop();
  vi.unstubAllEnvs();
});

beforeEach(async () => {
  await database.reset();
  const team = await database.teams.insertTeam({
    teamname: "Alpha",
    competitionId: COMPETITION_ID,
    email: "team@example.com",
    other: "",
    teamId: TEAM_ID,
    joinCode: "111-2222-333",
    credentials: "67676767-6767-4767-a767-676767676767",
  });
  await team.update({ pageState: "HOME" });
});

type Game = "relay" | "strategy";
const start = async (game: Game) => (await fetch(`${server.url}/team/me/${game}/play`, {
  method: "POST",
  headers: { cookie: `${TEAM_COOKIE}=${TEAM_ID}` },
})).status;

it("refuses a second start after the first answered", async () => {
  expect(await start("relay")).toBe(200);
  expect(await start("relay")).toBe(403);
});

it.each<[Game, Game]>([
  ["relay", "relay"],
  ["relay", "strategy"],
])("of overlapping %s and %s starts, keeps one match and refuses the other", async (first, second) => {
  const statuses = await Promise.all([start(first), start(second)]);

  const matches = await database.db.listMatches({});
  const team = await database.teams.getTeam({ teamId: TEAM_ID });
  const started = [team?.relayMatchID, team?.strategyMatchID].filter(id => id != null);
  expect(statuses.sort()).toStrictEqual([200, 403]);
  expect(matches).toHaveLength(1);
  expect(started).toStrictEqual([matches[0]]);
});
