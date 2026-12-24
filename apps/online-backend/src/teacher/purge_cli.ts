// `purgeTeachers` as its own process, as the team import is (import_teams.ts):
// an organiser runs it by hand inside the backend's container (README.md
// beside this file).
import '../env';
import { argv, exit } from 'process';
import { getDb } from '../server/db';
import { purgeTeachers, type PurgeReport, type PurgeTarget } from './purge';

const USAGE = 'Usage: teacher_purge.js <teacher id> | --all [--dry-run]';

// node: argv[0] vs teacher_purge.js: argv[1]
const args = argv.slice(2);
const dryRun = args.includes('--dry-run');
const named = args.filter(each => each !== '--dry-run');
if (named.length !== 1 || named[0] === '') {
  console.error(USAGE);
  exit(2);
}
const target: PurgeTarget = named[0] === '--all' ? 'all' : { teacherId: named[0] };

function print({ purged, errors, teachers, competitions, problems, teams, matches, imageFolders }: PurgeReport): void {
  const list = (items: string[]) => items.length === 0 ? ' none' : `\n${items.map(each => `  ${each}`).join('\n')}`;
  console.log(`Teachers:${list(teachers.map(({ id, name }) => `${id} ${name}`))}`);
  console.log(`Competitions:${list(competitions)}`);
  console.log(`Problems:${list(problems)}`);
  console.log(`Teams in those competitions: ${teams}, with ${matches} matches`);
  if (errors.length > 0) {
    console.error(`Nothing was removed:${list(errors)}`);
    return;
  }
  console.log(purged ? 'Removed all of the above.' : 'Dry run: nothing was removed.');
  if (imageFolders.length > 0) {
    console.log(`Their images stay in the bucket, which no server key may delete from:${list(imageFolders)}`);
    console.log('Warning: a set on the relay practice site may still show images from these folders. Delete one in the S3 console only once no published set uses it.');
  }
}

const { teams } = getDb();

// Migrates and syncs the tables as the server does at start, so a database a server has
// never opened is one with nothing to purge rather than an error.
teams.connect().then(() => purgeTeachers(teams, target, { dryRun })).then(async (report) => {
  print(report);
  await teams.sequelize.close();
  exit(report.errors.length > 0 ? 1 : 0);
}).catch((e: unknown) => {
  console.error('teacher purge failed', e);
  exit(1);
});
