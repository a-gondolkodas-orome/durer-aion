import { readFileSync } from 'node:fs';
import { QueryTypes, type Sequelize } from 'sequelize';

/** The columns and constraints that `open` leaves, a line each, when it starts
 *  from the tables of the `first-schema.sql` files given, or from none. Sorted,
 *  since a migration adds its column last. */
export async function schemaFrom(sequelize: Sequelize, files: string[], open: () => Promise<void>): Promise<string[]> {
  await sequelize.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public');
  for (const file of files) await sequelize.query(readFileSync(file, 'utf8'));
  await open();
  const rows = await sequelize.query<{ line: string }>(`
    SELECT concat_ws(' ', table_name, column_name, data_type, character_maximum_length, is_nullable, column_default) AS line
      FROM information_schema.columns WHERE table_schema = 'public'
    UNION ALL
    SELECT concat_ws(' ', conrelid::regclass, conname, pg_get_constraintdef(oid))
      FROM pg_constraint WHERE connamespace = 'public'::regnamespace`, { type: QueryTypes.SELECT });
  return rows.map(({ line }) => line).sort();
}
