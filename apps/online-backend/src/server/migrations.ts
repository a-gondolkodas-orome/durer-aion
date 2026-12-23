import { QueryTypes, type Sequelize, type Transaction } from 'sequelize';
import { Umzug, type UmzugStorage } from 'umzug';

// Changes to tables that exist already (#663). A fresh database needs none:
// `sync()` creates every missing table as the models have it, and changes no
// existing one, so a model's change to a table comes with an entry here
// (docs/DEVELOPMENT.md § *Changing the database*).

export interface Migration {
  /** What it is recorded by, so it never changes once merged: the date and
   *  what it does, `2026-12-23-teachers-last-used-on`. */
  name: string;
  sql: string;
}

/** Every migration, in the order they run; a new one goes last. */
export const migrations: Migration[] = [
  {
    name: '2026-12-23-teachers-last-used-on',
    sql: 'ALTER TABLE IF EXISTS "Teachers" ADD COLUMN "lastUsedOn" DATE DEFAULT NULL',
  },
];

/** Held while migrating, by a number no other lock of this database has: the
 *  server, the team import and the teacher purge are processes of their own. */
const MIGRATION_LOCK = 663;

const recorded: UmzugStorage<Context> = {
  async logMigration({ name, context: { sequelize, transaction } }) {
    await sequelize.query('INSERT INTO "Migrations" ("name") VALUES ($name)', { bind: { name }, transaction });
  },
  async unlogMigration({ name, context: { sequelize, transaction } }) {
    await sequelize.query('DELETE FROM "Migrations" WHERE "name" = $name', { bind: { name }, transaction });
  },
  async executed({ context: { sequelize, transaction } }) {
    const rows = await sequelize.query<{ name: string }>('SELECT "name" FROM "Migrations"', { type: QueryTypes.SELECT, transaction });
    return rows.map(({ name }) => name);
  },
};

interface Context {
  sequelize: Sequelize;
  transaction: Transaction;
}

/**
 * Runs the migrations this database has not had, and records them. Goes before
 * `sync()`, which may index a column that a migration adds.
 *
 * All of them in one transaction, records included, so one that fails leaves
 * the database as it was. A fresh database only has them recorded, since
 * `sync()` is about to create its tables as they are after them all.
 */
export async function migrate(sequelize: Sequelize, list: Migration[] = migrations): Promise<void> {
  await sequelize.transaction(async (transaction) => {
    await sequelize.query('SELECT pg_advisory_xact_lock($lock)', { bind: { lock: MIGRATION_LOCK }, transaction });
    await sequelize.query(
      'CREATE TABLE IF NOT EXISTS "Migrations" ("name" TEXT PRIMARY KEY, "ranAt" TIMESTAMPTZ NOT NULL DEFAULT now())', { transaction });
    const [{ fresh }] = await sequelize.query<{ fresh: boolean }>(
      `SELECT to_regclass('"Teams"') IS NULL AS "fresh"`, { type: QueryTypes.SELECT, transaction });
    const umzug = new Umzug<Context>({
      migrations: list.map(({ name, sql }) => ({
        name,
        up: async () => { if (!fresh) await sequelize.query(sql, { transaction }); },
      })),
      context: { sequelize, transaction },
      storage: recorded,
      logger: undefined,
    });
    // stderr: the team import's stdout is its export alone (team_import.ts).
    if (!fresh) umzug.on('migrated', ({ name }) => { console.error(`database migrated: ${name}`); });
    await umzug.up();
  });
}
