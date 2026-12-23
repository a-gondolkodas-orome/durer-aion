import { join } from 'node:path';
import { QueryTypes } from 'sequelize';
import { migrate, type Migration, migrations } from './migrations';
import { startTestDatabase } from './test_database';
import { schemaOf, startFrom } from './test_schema';

const FIRST_SCHEMA = join(__dirname, 'first-schema.sql');
const ADD: Migration = { name: '1-add', sql: 'ALTER TABLE "Problems" ADD COLUMN "difficulty" INTEGER' };
// Runs only after ADD.
const FILL: Migration = { name: '2-fill', sql: 'UPDATE "Problems" SET "difficulty" = 3' };

let database: Awaited<ReturnType<typeof startTestDatabase>>;
let logged: ReturnType<typeof vi.spyOn>;

beforeAll(async () => {
  database = await startTestDatabase();
}, 30_000);

afterAll(async () => {
  await database?.stop();
});

beforeEach(() => {
  logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  logged.mockRestore();
});

const sequelize = () => database.teams.sequelize;
const select = async (sql: string) => await sequelize().query(sql, { type: QueryTypes.SELECT });
const recorded = async () => await select('SELECT "name" FROM "SequelizeMeta" ORDER BY "name"');
const PROBLEM = `INSERT INTO "Problems" ("id", "body", "createdAt", "updatedAt") VALUES ('a--b', '{}', now(), now())`;

describe('migrate', () => {
  it('changes the tables of an existing database in order, once, and keeps its rows', async () => {
    await startFrom(sequelize(), FIRST_SCHEMA);
    await sequelize().query(PROBLEM);

    await migrate(sequelize(), [ADD]);
    await migrate(sequelize(), [ADD, FILL]);
    await migrate(sequelize(), [ADD, FILL]);

    expect(await select('SELECT "id", "difficulty" FROM "Problems"')).toEqual([{ id: 'a--b', difficulty: 3 }]);
    expect(await recorded()).toEqual([{ name: '1-add' }, { name: '2-fill' }]);
    expect(logged.mock.calls).toEqual([['database migrated: 1-add'], ['database migrated: 2-fill']]);
  });

  it('undoes the whole of one that fails, and goes on from there once it is fixed', async () => {
    await startFrom(sequelize(), FIRST_SCHEMA);
    await sequelize().query(PROBLEM);

    await expect(migrate(sequelize(), [ADD, { ...FILL, sql: `${FILL.sql}; ALTER TABLE "Nincs" ADD COLUMN "x" INTEGER` }]))
      .rejects.toThrow(/2-fill/);
    expect(await select('SELECT "difficulty" FROM "Problems"')).toEqual([{ difficulty: null }]);
    expect(await recorded()).toEqual([{ name: '1-add' }]);

    await migrate(sequelize(), [ADD, FILL]);
    expect(await select('SELECT "difficulty" FROM "Problems"')).toEqual([{ difficulty: 3 }]);
  });

  it('only records them in a fresh database, whose tables sync() is about to create', async () => {
    await startFrom(sequelize());
    await migrate(sequelize(), [ADD]);
    expect(await recorded()).toEqual([{ name: '1-add' }]);
    expect(logged).not.toHaveBeenCalled();
  });
});

// A model changed without a migration works on a fresh database, every other
// suite's included, and breaks each one that has data. This is what tells.
describe('the migrations', () => {
  it('bring the first schema to what the models create', async () => {
    await startFrom(sequelize());
    await database.teams.connect();
    const fresh = await schemaOf(sequelize());

    await startFrom(sequelize(), FIRST_SCHEMA);
    await database.teams.connect();

    expect(await schemaOf(sequelize())).toEqual(fresh);
  });

  it('have names of their own, in order', () => {
    const names = migrations.map(({ name }) => name);
    expect(names).toEqual([...new Set(names)].sort());
  });
});
