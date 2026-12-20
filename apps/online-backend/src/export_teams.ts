// The teams of the named competitions with their join codes, as the TSV the
// backup round's teams.json is built from (server/team_export.ts). Its own
// process, as the team import is (import_teams.ts): it reads the database only.
import './env';
import { argv, exit, stdout } from 'process';
import { getDb } from './server/db';
import { exportTeamsTsv } from './server/team_export';

// node: argv[0] vs export_teams.js: argv[1]
const competitionIds = argv.slice(2);
if (competitionIds.length === 0 || competitionIds.some(id => id === '' || id.startsWith('-'))) {
  console.error('Usage: export_teams.js <competition id>... > scripts/<round>-backup.tsv');
  exit(2);
}

const { db, teams } = getDb();

db.connect().then(() => teams.listTeams()).then(async (all) => {
  await teams.sequelize.close();
  const { tsv, counts, errors } = exportTeamsTsv(all ?? [], competitionIds);
  for (const [id, count] of counts) console.error(`${id}: ${count} csapat`);
  if (errors.length > 0) {
    for (const error of errors) console.error(error);
    exit(1);
  }
  stdout.write(tsv);
}).catch((e: unknown) => {
  console.error('team export failed', e);
  exit(1);
});
