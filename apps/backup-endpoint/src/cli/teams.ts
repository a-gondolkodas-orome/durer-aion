// `npm run backup:teams -- <team list> --round 2026-online --opens … --closes …`:
// gives every team of the list its code, writes the completed list for the live
// server to import, and uploads the round to the backup endpoint. It reads
// nothing from the live server: the backup is for when there is none.
// docs/DEPLOYMENT.md § The backup round's endpoint.
import { existsSync, renameSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { createRegistry } from 'problem-bank';
import { referenceBanks, rehearsedRoundBanks } from '../../../offline-frontend/src/round-banks';
import type { TeamModel } from '../../../online-backend/src/server/model';
import { buildTeamsFile, parseTeamsFile, type Round, type TeamsFile } from '../teams_file.ts';
import { aws, AwsError, readPepper, readStack, readTeamsJson, switchedOff, writeTeamsJson, type Stack } from './aws.ts';
import { completedList, completeTeams, lockedOut, readRound, Refusal, teamRecords } from './prepare.ts';
import { probe } from './probe.ts';

const USAGE = 'Használat: npm run backup:teams -- <névsor> --round <forduló> --opens <időpont> --closes <időpont> '
  + '[--stack durer-backup] [--reference]';

const print = (line: string) => { console.error(line); };

/** The stack and the file to upload to it, or why there is none to upload.
 * Throws when the backup already holds this round with other codes. */
function readUpload(name: string, round: Round, teams: readonly TeamModel[], completed: string):
  { stack: Stack, next: TeamsFile } | { failed: unknown } {
  let stack: Stack | undefined;
  let next: TeamsFile;
  let stored: string | undefined;
  try {
    stack = readStack(aws, name);
    if (stack === undefined) {
      throw new Refusal(`Nincs ${name} nevű stack ebben a régióban. Először: npm run backup:setup (docs/DEPLOYMENT.md).`);
    }
    next = buildTeamsFile(round, teamRecords(teams), readPepper(aws, stack));
    stored = readTeamsJson(aws, stack);
  } catch (failed) {
    return { failed };
  }
  const lost = stored === undefined ? [] : lockedOut(parseTeamsFile(stored), next);
  if (lost.length > 0) {
    throw new Refusal(`A tartalékon már fent van a(z) ${round.name} forduló, és ${lost.length} résztvevőjének a kódja ezzel a `
      + `névsorral nem működne: ${lost.slice(0, 10).join(', ')}. Valószínűleg másik gépen készült: onnan másold ide a `
      + `${completed} fájlt, és futtasd újra. Semmi sem változott.`);
  }
  return { stack, next };
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      round: { type: 'string' }, opens: { type: 'string' }, closes: { type: 'string' },
      stack: { type: 'string', default: 'durer-backup' }, reference: { type: 'boolean', default: false },
    },
  });
  if (positionals.length !== 1) throw new Refusal(USAGE);
  const [list] = positionals;
  if (!existsSync(list)) throw new Refusal(`Nincs ilyen fájl: ${list}`);
  const round = readRound(values.round, values.opens, values.closes);

  // Only what the backup page is built with: a competition missing from it
  // could be logged in to and not played.
  const { competitions } = createRegistry(values.reference ? referenceBanks : rehearsedRoundBanks);
  const completed = `scripts/${round.name}-teams.tsv`;
  const teams = await completeTeams(list, existsSync(completed) ? completed : undefined, [...competitions.values()], print);

  // Read before the list is written, so one with the wrong codes never is; but a
  // failure to reach AWS is told only after it, since the live server needs the list.
  const upload = readUpload(values.stack, round, teams, completed);

  // Beside and renamed, as the list just read may be this very file.
  writeFileSync(`${completed}.new`, completedList(teams), { mode: 0o600 });
  renameSync(`${completed}.new`, completed);
  print(`\n${completed}: ${teams.length} résztvevő. Ezt importáld az éles szerveren, és őrizd meg: ebben vannak a belépőkódok.`);
  for (const id of competitions.keys()) {
    print(`  ${id}: ${teams.filter(({ competitionId }) => competitionId === id).length}`);
  }

  if ('failed' in upload) {
    print('\nA tartalék viszont nem kapta meg a névsort. Ha a hiba elhárult, futtasd újra: a kódok maradnak.');
    throw upload.failed;
  }
  const { stack, next } = upload;
  writeTeamsJson(aws, stack, JSON.stringify(next));
  print(`\nA tartalék megkapta a névsort. Belépés: ${round.window.opensAt} – ${round.window.closesAt}.`);

  const problems = [...switchedOff(aws, stack), ...await probe(stack)];
  if (problems.length > 0) throw new Refusal(`De a tartalék így nem működik:\n${problems.map(line => `  - ${line}`).join('\n')}`);
  print('A belépés és a feltöltés válaszol.');
}

main().catch((error: unknown) => {
  const known = error instanceof Refusal || error instanceof AwsError
    || (error instanceof TypeError && 'code' in error && String(error.code).startsWith('ERR_PARSE_ARGS'));
  console.error(known ? error.message : error);
  process.exitCode = 1;
});
