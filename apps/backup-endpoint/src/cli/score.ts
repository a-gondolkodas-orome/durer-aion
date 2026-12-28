// `npm run backup-round:score -- --round 2026-online`: downloads what the teams
// uploaded in the round and writes its results, as scripts/admin.py does the
// live round's. docs/DEPLOYMENT.md § The backup round's endpoint.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { judgeProblems } from 'game/relay-judge';
import { createRegistry } from 'problem-bank';
import { referenceBanks, rehearsedRoundBanks } from '../../../offline-frontend/src/round-banks';
import { isId, parseTeamsFile } from '../teams_file.ts';
import { aws, readStack, readTeamsJson } from './aws.ts';
import { completeTeams } from './prepare.ts';
import { resultsTable, type TeamResult } from './results.ts';
import { Refusal, run } from './run.ts';
import { readUpload, scoreRelay, scoreStrategy, type Upload } from './scoring.ts';

const print = (line: string) => { console.error(line); };

const section = (title: string, lines: readonly string[]) => lines.length === 0 ? [] : [title, ...lines.map(line => `  - ${line}`), ''];

/** A team's uploads in the order they arrived, which their names sort by. */
function teamUploads(folder: string): { uploads: Upload[], unread: number } {
  const read = readdirSync(folder).toSorted().map(name => readUpload(name, readFileSync(join(folder, name), 'utf8')));
  const uploads = read.filter(upload => upload !== null);
  return { uploads, unread: read.length - uploads.length };
}

async function main() {
  const { values } = parseArgs({
    options: {
      round: { type: 'string' }, stack: { type: 'string', default: 'durer-backup' }, reference: { type: 'boolean', default: false },
    },
  });
  if (!isId(values.round)) throw new Refusal('Használat: npm run backup-round:score -- --round <forduló> [--stack durer-backup] [--reference]');
  const { round } = values;
  const list = `scripts/${round}-teams.tsv`;
  if (!existsSync(list)) throw new Refusal(`Nincs meg a ${list}, amit a backup-round:prepare-teams írt: másold ide arról a gépről, ahol készült.`);
  const { competitions, problems } = createRegistry(values.reference ? referenceBanks : rehearsedRoundBanks);
  const teams = new Map((await completeTeams(list, undefined, [...competitions.values()], print)).map(team => [team.teamId, team]));

  const stack = readStack(aws, values.stack);
  if (stack === undefined) throw new Refusal(`Nincs ${values.stack} nevű stack ebben a régióban.`);
  // The bucket holds the last round's window only.
  const stored = readTeamsJson(aws, stack);
  const current = stored === undefined ? undefined : parseTeamsFile(stored).round;
  const roundWindow = current?.name === round ? current.window : undefined;
  if (roundWindow === undefined) {
    print(`A tartalékon már nem a(z) ${round} forduló van, így a belépési ideje nem ismert: minden mérkőzés számít, bármikor kezdték.`);
  }
  // In admin.py's folder, which git and docker ignore: the results name join codes.
  const output = `scripts/admin-output/backup-${round}`;
  const downloaded = join(output, 'uploads');
  mkdirSync(downloaded, { recursive: true });
  print(`Feltöltések letöltése ide: ${downloaded}`);
  aws(['s3', 'sync', `s3://${stack.bucket}/uploads/${round}/`, downloaded, '--only-show-errors']);

  const results = new Map<string, TeamResult[]>();
  const evaluate: string[] = [];
  const warnings: string[] = [];
  for (const teamId of readdirSync(downloaded)) {
    const team = teams.get(teamId);
    const competition = team && competitions.get(team.competitionId);
    if (team === undefined || competition === undefined) {
      warnings.push(`${teamId}: feltöltött, de nincs a névsorban`);
      continue;
    }
    const { teamName, joinCode, startOpensAt, startClosesAt } = team;
    const own = startOpensAt === null ? [] : [{ opensAt: startOpensAt, ...(startClosesAt !== null && { closesAt: startClosesAt }) }];
    // The round's too: a team may get its own only after the round, to send
    // what its browser still holds (docs/DEPLOYMENT.md § How it answers).
    const windows = roundWindow && [...own, roundWindow];
    const { uploads, unread } = teamUploads(join(downloaded, teamId));
    const { relay: relayConfig, strategy: strategyConfig, languages } = competition;
    const relay = relayConfig && scoreRelay(uploads, judgeProblems(relayConfig, languages, problems), relayConfig.durationMinutes, windows);
    const strategy = strategyConfig && scoreStrategy(uploads, strategyConfig.durationMinutes, windows);
    if (unread > 0) warnings.push(`${teamName} (${teamId}): ${unread} fájlja nem a versenyoldalé`);
    for (const [label, score] of [['váltó', relay], ['stratégiás játék', strategy]] as const) {
      if (score?.evaluate !== undefined) evaluate.push(`${teamName} (${teamId}), ${label}: ${score.evaluate}`);
      for (const warning of score?.warnings ?? []) warnings.push(`${teamName} (${teamId}), ${label}: ${warning}`);
    }
    // Logged in and started nothing: no row, as in the live results.
    if (relay ?? strategy) results.set(competition.id, [...results.get(competition.id) ?? [], { teamName, joinCode, relay, strategy }]);
  }

  for (const [id, rows] of results) {
    const path = join(output, `durer-results-${new Date().getFullYear()}-${id}.tsv`);
    // Checked above: only a competition of the registry gets rows.
    const competition = competitions.get(id);
    if (competition) writeFileSync(path, resultsTable(competition, rows), { mode: 0o600 });
    print(`${path}: ${rows.length} csapat`);
  }
  if (results.size === 0) print('Ebben a fordulóban még senki sem játszott.');
  const report = [
    ...section('EGYENKÉNT KELL ELBÍRÁLNI: ezek a csapatok több mérkőzést játszottak. Lehet, hogy elromlott a gépük, de az is, hogy a feladatok ismeretében kezdték újra.', evaluate),
    ...section('Nézd át:', warnings),
  ].join('\n');
  writeFileSync(join(output, 'warnings.txt'), report, { mode: 0o600 });
  if (report !== '') print(`\n${join(output, 'warnings.txt')}:\n${report}`);
}

run(main);
