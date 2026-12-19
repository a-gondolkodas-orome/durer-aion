// `npm run backup:teams -- <file>.tsv.export > <file>.tsv.backup-teams.json`:
// teams.json for the login function, from the team import's export. The pepper
// comes from BACKUP_PEPPER, the stack's Pepper parameter, so it stays out of
// the shell's history. docs/DEPLOYMENT.md § The backup round's endpoint.
import { readFileSync } from 'node:fs';
import { buildTeamsFile } from './teams_file.ts';

const [file] = process.argv.slice(2);
const pepper = process.env.BACKUP_PEPPER ?? '';
if (file === undefined) {
  console.error('Használat: npm run backup:teams -- <fájl>.tsv.export > <fájl>.tsv.backup-teams.json');
  process.exit(2);
}
if (pepper.length < 32) {
  console.error('A BACKUP_PEPPER környezeti változó kell: a stack Pepper paramétere, legalább 32 karakter.');
  process.exit(2);
}
const { file: teams, errors } = buildTeamsFile(readFileSync(file, 'utf8'), pepper);
for (const error of errors) console.error(error);
if (errors.length > 0) process.exit(1);
console.error(`${Object.keys(teams.teams).length} csapat.`);
process.stdout.write(`${JSON.stringify(teams, null, 2)}\n`);
