#!/usr/bin/env node
// Writes banks/<bank-name>.ts from the named competitions of an exported
// bundle, and prints the lines that register it:
//
//   npm run bank:from-bundle -- <bundle.json> <bank-name> <competition id>...
//
// docs/COMPETITIONS.md § In the database, and back into code says when to run it. It checks
// none of the rules: registered, the bank is validated as every bank is, by
// the registry suite and the server at start. So Node runs it as it is,
// stripping its types, and it imports nothing at run time but Node's own.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CompetitionId } from 'schemas';
import type { Bundle } from './bundle';
import type { Bank } from './registry';
import type { CompetitionBank } from './sources';

export const BANKS = fileURLToPath(new URL('../banks/', import.meta.url));
// A file name that is also an identifier once camel-cased, as the banks' are.
const NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

/// The bank of the competitions `ids` of `bundle`, with the bundle's problems
/// their relays use and no other, or why it makes none. A problem two of a
/// round's competitions share goes into the one bank, so name them together.
export function bankFromBundle(bundle: Bundle, ids: readonly CompetitionId[]): { bank: Bank } | { errors: string[] } {
  if (ids.length === 0) return { errors: ['No competition is named'] };
  const missing = ids.filter(id => !(id in bundle.competitions));
  if (missing.length > 0) {
    return { errors: missing.map(id => `The bundle holds no competition ${id}`) };
  }
  const competitions: CompetitionBank = Object.fromEntries(ids.map(id => [id, bundle.competitions[id]]));
  const used = new Set(Object.values(competitions)
    .flatMap(competition => competition.relay?.problems.map(({ problemId }) => problemId) ?? []));
  return { bank: { competitions, problems: Object.fromEntries(Object.entries(bundle.problems).filter(([id]) => used.has(id))) } };
}

/// The exported bundle in the file at `path`.
export function readBundleFile(path: string): Bundle {
  const bundle = JSON.parse(readFileSync(path, 'utf8')) as Bundle;
  if (bundle.format !== 'durer-competitions') throw new Error(`${path} is no exported bundle`);
  return bundle;
}

/// `value` as the banks write it, its lines after the first at `indent`: ids in
/// single quotes and prose in double, and on one line what is in an array, the
/// metadata and the strategy game.
export function bankLiteral(value: unknown, indent = '', oneLine = false): string {
  if (typeof value === 'string') return /^[\w-]+$/.test(value) ? `'${value}'` : JSON.stringify(value);
  if (typeof value !== 'object' || value === null) return JSON.stringify(value);
  const isArray = Array.isArray(value);
  const flat = oneLine || (isArray && value.every(each => typeof each !== 'object'));
  const parts = Object.entries(value).map(([key, each]) => {
    const text = bankLiteral(each, `${indent}  `, flat || isArray || key === 'metadata' || key === 'strategy');
    return isArray ? text : `${/^[a-z]\w*$/i.test(key) ? key : bankLiteral(key)}: ${text}`;
  });
  const [open, close] = isArray ? '[]' : '{}';
  if (parts.length === 0) return open + close;
  if (flat) return isArray ? `[${parts.join(', ')}]` : `{ ${parts.join(', ')} }`;
  return `${open}\n${parts.map(part => `${indent}  ${part},\n`).join('')}${indent}${close}`;
}

/// The source of a file under banks/ that exports `bank`.
export function bankFile(bank: Bank): string {
  return [
    "import type { CompetitionBank, ProblemBank } from '../src/sources';",
    '',
    '// TODO: which round this is, as the other banks say.',
    '',
    `export const competitions: CompetitionBank = ${bankLiteral(bank.competitions)};`,
    '',
    `export const problems: ProblemBank = ${bankLiteral(bank.problems)};`,
    '',
  ].join('\n');
}

/// The name the registries import the bank `name` as: edition-21-online is
/// edition21Online.
function importName(name: string): string {
  return name.replace(/-([a-z0-9])/g, (_, char: string) => char.toUpperCase());
}

/// Writes the bank the competitions `ids` of the bundle at `bundlePath` make
/// to `<directory>/<name>.ts`, and returns its path with what registers it,
/// as text to print.
export function writeBank(bundlePath: string, name: string, ids: readonly CompetitionId[], directory = BANKS): string {
  if (!NAME.test(name)) {
    throw new Error(`"${name}" is no bank name: lowercase ASCII letters and digits, single dashes between words, a letter first`);
  }
  const path = join(directory, `${name}.ts`);
  if (existsSync(path)) throw new Error(`${path} exists already: npm run bank:update carries a bundle into it`);
  const bundle = readBundleFile(bundlePath);
  const made = bankFromBundle(bundle, ids);
  if ('errors' in made) {
    const held = Object.keys(bundle.competitions).map(id => `  ${id}`);
    throw new Error([...made.errors, 'The bundle holds the competitions', ...held].join('\n'));
  }
  writeFileSync(path, bankFile(made.bank));

  const as = importName(name);
  const competitions = Object.entries(made.bank.competitions);
  // The practice site lists relays only, and throws on any other competition.
  const listed = competitions.filter(([, competition]) => competition.relay !== undefined).map(([id]) => id);
  const unlisted = competitions.filter(([, competition]) => competition.relay === undefined).map(([id]) => id);
  return [
    `Wrote ${path}: ${competitions.length} competitions, ${Object.keys(made.bank.problems).length} problems.`,
    '',
    'Register it in packages/problem-bank/all.ts, which the live round serves, unless it is a teacher\'s set:',
    `  import * as ${as} from './banks/${name}';`,
    `  ${as},  (in the banks list)`,
    '',
    'To list it on the relay practice site once it is released, in apps/relay-practise-frontend/src/practice-sets.ts:',
    `  import * as ${as} from "problem-bank/banks/${name}";`,
    `  ${as},  (in the createRegistry list)`,
    ...listed.map(id => `  "${id}",  (in listedIds, or in unlistedIds to serve it by its link alone)`),
    ...unlisted.length > 0 ? [`In neither, having no relay: ${unlisted.join(', ')}`] : [],
  ].join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [bundlePath, name, ...ids] = process.argv.slice(2);
  if (bundlePath === undefined || name === undefined) {
    console.error('Usage: npm run bank:from-bundle -- <bundle.json> <bank-name> <competition id>...');
    process.exit(1);
  }
  try {
    console.log(writeBank(bundlePath, name, ids));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
