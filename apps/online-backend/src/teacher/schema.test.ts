import { join } from "node:path";
import { startTestDatabase } from "../server/test_database";
import { schemaFrom } from "../server/test_schema";
import { openTeacherTables } from "./model";

const FIRST_SCHEMA = [join(__dirname, "../server/first-schema.sql"), join(__dirname, "first-schema.sql")];

// As migrations.test.ts checks the core's tables.
it("the migrations bring the first teacher tables to what the models create", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const { teams, stop } = await startTestDatabase();
  onTestFinished(async () => {
    vi.restoreAllMocks();
    await stop();
  });
  const open = async () => {
    await teams.connect();
    await openTeacherTables(teams.sequelize);
  };
  expect(await schemaFrom(teams.sequelize, FIRST_SCHEMA, open)).toEqual(await schemaFrom(teams.sequelize, [], open));
}, 30_000);
