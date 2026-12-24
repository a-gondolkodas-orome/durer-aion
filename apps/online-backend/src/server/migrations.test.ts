import { join } from 'node:path';
import { migrate } from './migrations';
import { startTestDatabase } from './test_database';
import { schemaFrom } from './test_schema';

const FIRST_SCHEMA = join(__dirname, 'first-schema.sql');

let database: Awaited<ReturnType<typeof startTestDatabase>>;

beforeAll(async () => {
  database = await startTestDatabase();
}, 30_000);

afterAll(async () => {
  await database?.stop();
});

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

// A model changed without a migration works on a fresh database, every other
// suite's included, and breaks each one that has data. This is what tells.
it('the migrations bring the first schema to what the models create', async () => {
  const { sequelize } = database.teams;
  const connect = () => database.teams.connect();
  expect(await schemaFrom(sequelize, [FIRST_SCHEMA], connect)).toEqual(await schemaFrom(sequelize, [], connect));
});

it('a migration runs on an existing database once, and never on a fresh one, which sync() creates up to date', async () => {
  const { sequelize } = database.teams;
  // Fails if run again, or with no table to change.
  const add = { name: 'add', sql: 'ALTER TABLE "Problems" ADD COLUMN "difficulty" INTEGER' };
  const migrateTwice = async () => {
    await migrate(sequelize, [add]);
    await migrate(sequelize, [add]);
  };
  expect(await schemaFrom(sequelize, [FIRST_SCHEMA], migrateTwice)).toContain('Problems difficulty integer YES');
  await schemaFrom(sequelize, [], migrateTwice);
});
