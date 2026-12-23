import { join } from "node:path";
import { startTestDatabase } from "../server/test_database";
import { schemaOf, startFrom } from "../server/test_schema";
import { openTeacherTables } from "./model";

const CORE = join(__dirname, "../server/first-schema.sql");
const TEACHERS = join(__dirname, "first-schema.sql");

// As migrations.test.ts checks the core's tables.
it("migrations bring the first teacher tables to what the models create", async () => {
  const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const database = await startTestDatabase();
  try {
    const { sequelize } = database.teams;
    const schemaFrom = async (...files: string[]) => {
      await startFrom(sequelize, ...files);
      await database.teams.connect();
      await openTeacherTables(sequelize);
      return await schemaOf(sequelize);
    };
    const fresh = await schemaFrom();
    expect(fresh.some(line => line.startsWith("Teachers "))).toBe(true);
    expect(await schemaFrom(CORE, TEACHERS)).toEqual(fresh);
    // A server that turns the teacher accounts on later.
    expect(await schemaFrom(CORE)).toEqual(fresh);
  } finally {
    await database.stop();
    logged.mockRestore();
  }
}, 30_000);
