import { readFileSync } from 'node:fs';
import { QueryTypes, type Sequelize } from 'sequelize';

/** Leaves the database with the tables of the `first-schema.sql` files given,
 *  or with none: one whose server never ran a migration. */
export async function startFrom(sequelize: Sequelize, ...files: string[]): Promise<void> {
  await sequelize.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public');
  for (const file of files) await sequelize.query(readFileSync(file, 'utf8'));
}

/** Every column, constraint and index, a line each, sorted: a migration adds a
 *  column last, and the order of columns means nothing. */
export async function schemaOf(sequelize: Sequelize): Promise<string[]> {
  const rows = await sequelize.query<{ line: string }>(`
    SELECT concat_ws(' ', table_name, column_name, data_type, character_maximum_length, is_nullable, column_default) AS line
      FROM information_schema.columns WHERE table_schema = 'public'
    UNION ALL
    SELECT concat_ws(' ', conrelid::regclass, conname, pg_get_constraintdef(oid)) FROM pg_constraint WHERE connamespace = 'public'::regnamespace
    UNION ALL
    SELECT indexdef FROM pg_indexes WHERE schemaname = 'public'`, { type: QueryTypes.SELECT });
  return rows.map(({ line }) => line).sort();
}
