import type { Sequelize } from 'sequelize';
import { SequelizeStorage, Umzug } from 'umzug';

// Changes to tables that exist already (#663). A fresh database needs none:
// `sync()` creates every missing table as the models have it, and changes no
// existing one, so a model's change to a table comes with an entry here
// (docs/DEVELOPMENT.md § *Changing the database*).

export interface Migration {
  /** What it is recorded by, so it never changes once merged: the date and
   *  what it does, `2026-12-23-teachers-last-used-on`. */
  name: string;
  /** Harmless to run twice, which a crash before it is recorded leads to.
   *  Postgres undoes all its statements if one fails. */
  sql: string;
}

/** Every migration, in the order they run; a new one goes last. */
export const migrations: Migration[] = [
  {
    name: '2026-12-23-teachers-last-used-on',
    sql: `
      ALTER TABLE IF EXISTS "Teachers"
        ADD COLUMN IF NOT EXISTS "lastUsedOn" DATE DEFAULT NULL
    `,
  },
  {
    name: '2026-12-31-image-uploads-created-by',
    sql: `
      ALTER TABLE IF EXISTS "ImageUploads"
        ADD COLUMN IF NOT EXISTS "createdBy" VARCHAR(255) DEFAULT NULL
    `,
  },
];

/**
 * Runs the migrations this database has not had, and records them in its
 * `SequelizeMeta` table. Goes before `sync()`, which may index a column that a
 * migration adds. A fresh database only has them recorded, since `sync()` is
 * about to create its tables as they are after them all.
 */
export async function migrate(sequelize: Sequelize, list: Migration[] = migrations): Promise<void> {
  const fresh = !await sequelize.getQueryInterface().tableExists('Teams');
  const umzug = new Umzug({
    migrations: list.map(({ name, sql }) => ({
      name,
      up: async () => { if (!fresh) await sequelize.query(sql); },
    })),
    storage: new SequelizeStorage({ sequelize }),
    logger: undefined,
  });
  // stderr: the team import's stdout is its export alone (team_import.ts).
  if (!fresh) umzug.on('migrated', ({ name }) => { console.error(`database migrated: ${name}`); });
  await umzug.up();
}
