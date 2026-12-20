// `npm run -s backup:teams -- <round>-backup.tsv > <round>-backup.tsv.json`: teams.json
// for the login function, from what `npm run teams:export` wrote from the
// database. The pepper comes from BACKUP_PEPPER, the stack's Pepper parameter,
// so it stays out of the shell's history. docs/DEPLOYMENT.md § The backup
// round's endpoint.
import { readFileSync } from 'node:fs';
import { buildTeamsFile } from './teams_file.ts';

const [file] = process.argv.slice(2);
const pepper = process.env.BACKUP_PEPPER ?? '';
if (file === undefined) {
  console.error('Használat: npm run -s backup:teams -- scripts/<forduló>-backup.tsv > scripts/<forduló>-backup.tsv.json');
  process.exit(2);
}
if (pepper.length < 32) {
  console.error('A BACKUP_PEPPER környezeti változó kell: a stack Pepper paramétere, legalább 32 karakter.');
  process.exit(2);
}
const { file: teams, errors } = buildTeamsFile(readFileSync(file, 'utf8'), pepper);
for (const error of errors) console.error(error);
if (errors.length > 0) process.exit(1);
const records = Object.values(teams.teams);
// Uploaded, an empty file would lock every team out.
if (records.length === 0) {
  console.error('A fájlban nincs egy csapat sem.');
  process.exit(1);
}
const counts = new Map<string, number>();
for (const { competitionId } of records) counts.set(competitionId, (counts.get(competitionId) ?? 0) + 1);
for (const [id, count] of counts) console.error(`${id}: ${count} csapat`);
process.stdout.write(`${JSON.stringify(teams, null, 2)}\n`);
