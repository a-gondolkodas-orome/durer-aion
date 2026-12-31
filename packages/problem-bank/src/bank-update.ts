#!/usr/bin/env node
// Carries what an exported bundle says differently into a bank that exists:
//
//   npm run bank:update -- <bundle.json> <bank-name> [<competition id>...]
//
// docs/COMPETITIONS.md § Database edits, back into a bank says when to run it.
// The competitions named are new ones for the bank to take. A competition or
// problem that differs is written anew as a whole, and the rest of the file is
// left as it is. Like bank-from-bundle.ts it checks none of the rules, and Node
// runs it as it is, stripping its types.

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import type { CompetitionId } from 'schemas';
import { bankLiteral, BANKS, readBundleFile } from './bank-from-bundle.ts';
import type { Bundle } from './bundle';
import type { Bank } from './registry';

/// `value` with its keys in the order `like` has them: the database keeps none.
function inOrderOf(like: unknown, value: unknown): unknown {
  if (typeof value !== 'object' || value === null) return value;
  const was = (typeof like === 'object' && like !== null ? like : {}) as Record<string, unknown>;
  if (Array.isArray(value)) return value.map((each, index) => inOrderOf(was[index], each));
  const is = value as Record<string, unknown>;
  return Object.fromEntries([...new Set([...Object.keys(was).filter(key => key in is), ...Object.keys(is)])]
    .map(key => [key, inOrderOf(was[key], is[key])]));
}

/// `source` with the entry `id` of its map `map` saying `value`: in the place of
/// the one it holds, or else at the map's end.
function withEntry(source: string, map: keyof Bank, id: string, value: unknown, isNew: boolean): string {
  const entry = `  '${id}': ${bankLiteral(value, '  ')},`;
  const place = isNew
    ? new RegExp(`(?<=^export const ${map}\\b[^{]*\\{[^]*?)\\n?(?=\\};$)`, 'm')
    : new RegExp(`^  (['"])${id}\\1: \\{\\n[^]*?^  \\},$`, 'm');
  if (!place.test(source)) throw new Error(`Found no place for ${id}: is the bank laid out as the others are?`);
  return source.replace(place, () => isNew ? `\n${entry}\n` : entry);
}

const namedIn = (competitions: Bank['competitions']) => new Set(
  Object.values(competitions).flatMap(({ relay }) => relay?.problems.map(({ problemId }) => problemId) ?? []));

/// What an update did: the ids changed and added, and what is left to a person.
export interface BankUpdate {
  source: string;
  changed: string[];
  added: string[];
  /// Competitions whose start window in the bundle is not the bank's.
  windows: string[];
  /// Problems of the bank that a relay of it named before, and none does now.
  dropped: string[];
  /// What the bundle holds and this bank does not take, with the bank that holds it, if one does.
  left: { id: string; bank?: string }[];
}

/// `source`, the bank `name` of `banks`, as `bundle` says it: the competitions
/// and problems it holds, the competitions `ids`, and the problems its relays
/// name that no bank holds yet.
export function updateBank(source: string, banks: ReadonlyMap<string, Bank>, name: string, bundle: Bundle, ids: readonly CompetitionId[] = []): BankUpdate {
  const before = banks.get(name);
  if (before === undefined) throw new Error(`There is no bank ${name}: make it with npm run bank:from-bundle`);
  const holderOf = (id: string) => [...banks].find(([, bank]) => id in bank.competitions || id in bank.problems)?.[0];

  const errors = ids.flatMap(id => {
    const holder = holderOf(id);
    if (holder !== undefined) return [`${holder} holds ${id} already`];
    return id in bundle.competitions ? [] : [`The bundle holds no competition ${id}`];
  });
  if (errors.length > 0) throw new Error(errors.join('\n'));

  const update: BankUpdate = { source, changed: [], added: [], windows: [], dropped: [], left: [] };
  const take = (map: keyof Bank, id: string, value: unknown) => {
    const held = before[map][id];
    if (isDeepStrictEqual(held, value)) return;
    update.source = withEntry(update.source, map, id, inOrderOf(held, value), held === undefined);
    (held === undefined ? update.added : update.changed).push(id);
  };

  const competitions = { ...before.competitions };
  for (const [id, { startWindow, ...rest }] of Object.entries(bundle.competitions)) {
    if (!(id in competitions) && !ids.includes(id)) continue;
    // A window is one server's. In the bank, every server would hold teams to it.
    const kept = before.competitions[id]?.startWindow;
    if (!isDeepStrictEqual(startWindow, kept)) update.windows.push(id);
    competitions[id] = kept === undefined ? rest : { ...rest, startWindow: kept };
    take('competitions', id, competitions[id]);
  }

  const named = namedIn(competitions);
  const missing = [...named].filter(id => holderOf(id) === undefined);
  const unknown = missing.filter(id => !(id in bundle.problems));
  if (unknown.length > 0) {
    throw new Error(unknown.map(id => `A relay names the problem ${id}, which neither the bundle nor a bank holds`).join('\n'));
  }
  const problemIds = [...Object.keys(before.problems).filter(id => id in bundle.problems), ...missing];
  for (const id of problemIds) take('problems', id, bundle.problems[id]);

  update.dropped = [...namedIn(before.competitions)].filter(id => id in before.problems && !named.has(id));
  update.left = [...Object.keys(bundle.competitions), ...Object.keys(bundle.problems)]
    .filter(id => !(id in competitions) && !problemIds.includes(id))
    .map(id => ({ id, bank: holderOf(id) }));
  return update;
}

/// Updates `<directory>/<name>.ts` from the bundle at `bundlePath`, and
/// returns what it did, as text to print.
export async function writeUpdate(bundlePath: string, name: string, ids: readonly CompetitionId[], directory = BANKS): Promise<string> {
  const bundle = readBundleFile(bundlePath);
  const path = join(directory, `${name}.ts`);
  const banks = new Map<string, Bank>();
  for (const file of readdirSync(directory).filter(file => file.endsWith('.ts'))) {
    banks.set(file.slice(0, -'.ts'.length), await import(pathToFileURL(join(directory, file)).href) as Bank);
  }
  const { source, changed, added, windows, dropped, left } =
    updateBank(existsSync(path) ? readFileSync(path, 'utf8') : '', banks, name, bundle, ids);
  const isChanged = changed.length + added.length > 0;
  if (isChanged) writeFileSync(path, source);

  const list = (title: string, lines: string[]) => lines.length === 0 ? [] : ['', title, ...lines.map(line => `  ${line}`)];
  return [
    isChanged ? `Updated ${path}. Read its diff before committing.` : `Nothing to change in ${name}.`,
    ...list('Changed:', changed),
    ...list('Added:', added),
    ...list('Start window not carried over, as it is the server\'s own:', windows),
    ...list('No longer in a relay of this bank, but still in it. Remove one by hand if nothing else uses it:', dropped),
    ...list('In the bundle, but not in this bank, so left out:',
      left.map(({ id, bank }) => bank === undefined ? `${id}, in no bank` : `${id}, in ${bank}: update that bank too`)),
  ].join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [bundlePath, name, ...ids] = process.argv.slice(2);
  if (bundlePath === undefined || name === undefined) {
    console.error('Usage: npm run bank:update -- <bundle.json> <bank-name> [<competition id>...]');
    process.exit(1);
  }
  try {
    console.log(await writeUpdate(bundlePath, name, ids));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
