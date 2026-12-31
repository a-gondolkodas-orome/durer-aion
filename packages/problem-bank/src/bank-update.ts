#!/usr/bin/env node
// Carries what an exported bundle says differently into a bank that exists:
//
//   npm run bank:update -- <bundle.json> <bank-name> [<competition id>...]
//
// docs/COMPETITIONS.md § In the database, and back into code says when to run it. The
// competitions named are new ones for the bank to take. Only the values that
// differ are rewritten, so the bank keeps its comments, layout and order, and
// the diff shows the organisers' edits alone. Like bank-from-bundle.ts it
// checks none of the rules, and Node runs it as it is, stripping its types.

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import ts from 'typescript';
import type { CompetitionId } from 'schemas';
import { BANKS, readBundleFile } from './bank-from-bundle.ts';
import type { Bundle } from './bundle';
import type { Bank } from './registry';

type Entries = Record<string, unknown>;
interface Edit { start: number; end: number; text: string }

const isEntries = (value: unknown): value is Entries =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/// The object literals a bank's source exports.
interface BankSource {
  file: ts.SourceFile;
  competitions: ts.ObjectLiteralExpression;
  problems: ts.ObjectLiteralExpression;
}

function parseBank(source: string, name: string): BankSource {
  const file = ts.createSourceFile(`${name}.ts`, source, ts.ScriptTarget.Latest, true);
  const literal = (exported: string) => {
    for (const statement of file.statements) {
      if (!ts.isVariableStatement(statement)) continue;
      for (const { name: variable, initializer } of statement.declarationList.declarations) {
        if (variable.getText() === exported && initializer !== undefined && ts.isObjectLiteralExpression(initializer)) return initializer;
      }
    }
    throw new Error(`${name} exports no object literal "${exported}"`);
  };
  return { file, competitions: literal('competitions'), problems: literal('problems') };
}

function keyOf(property: ts.ObjectLiteralElementLike): string {
  if (ts.isPropertyAssignment(property) && (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name))) {
    return property.name.text;
  }
  throw new Error(`Not a plain property, so it cannot be updated: ${property.getText()}`);
}

const valueNode = (property: ts.ObjectLiteralElementLike) => (property as ts.PropertyAssignment).initializer;

/// What a literal says. A bank is data: anything computed in it is refused.
function valueOf(node: ts.Expression): unknown {
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken) return -Number(node.operand.getText());
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(valueOf);
  if (ts.isObjectLiteralExpression(node)) {
    return Object.fromEntries(node.properties.map(property => [keyOf(property), valueOf(valueNode(property))]));
  }
  throw new Error(`Not a plain value, so it cannot be updated: ${node.getText()}`);
}

function readBank(source: string, name: string): Bank {
  const { competitions, problems } = parseBank(source, name);
  return { competitions: valueOf(competitions), problems: valueOf(problems) } as Bank;
}

/// A string as the banks write one, in single quotes.
function quoted(text: string): string {
  const inside = JSON.stringify(text).slice(1, -1)
    .replace(/\\.|'/g, each => each === '\\"' ? '"' : each === "'" ? "\\'" : each);
  return `'${inside}'`;
}

const keyText = (key: string) => /^[a-z]\w*$/i.test(key) ? key : quoted(key);

/// The value as the banks write it, its lines after the first at `indent`: an
/// object of numbers and strings in an array, a relay's entry, takes one line.
function render(value: unknown, indent: string, inArray = false): string {
  const inner = `${indent}  `;
  if (typeof value === 'string') return quoted(value);
  if (Array.isArray(value)) {
    if (value.every(each => typeof each !== 'object')) return `[${value.map(each => render(each, indent)).join(', ')}]`;
    return `[\n${value.map(each => `${inner}${render(each, inner, true)},\n`).join('')}${indent}]`;
  }
  if (!isEntries(value)) return JSON.stringify(value);
  const properties = Object.entries(value).map(([key, each]) => `${keyText(key)}: ${render(each, inner)}`);
  if (properties.length === 0) return '{}';
  return inArray && Object.values(value).every(each => typeof each !== 'object')
    ? `{ ${properties.join(', ')} }`
    : `{\n${properties.map(each => `${inner}${each},\n`).join('')}${indent}}`;
}

const isOnOneLine = (node: ts.Node) => !node.getText().includes('\n');

/// The indentation of the line `node` starts on.
function indentOf(node: ts.Node): string {
  const { text } = node.getSourceFile();
  return /^ */.exec(text.slice(text.lastIndexOf('\n', node.getStart()) + 1))?.[0] ?? '';
}

/// The edits that make the literal `node` say `value`, each as small as it can be.
function editsTo(node: ts.Expression, value: unknown): Edit[] {
  if (isDeepStrictEqual(valueOf(node), value)) return [];
  const whole = (text: string) => [{ start: node.getStart(), end: node.getEnd(), text }];

  if (ts.isObjectLiteralExpression(node) && isEntries(value)) {
    const kept = node.properties.filter(property => keyOf(property) in value);
    const held = new Set(kept.map(keyOf));
    const added = Object.entries(value).filter(([key]) => !held.has(key));
    const inner = `${indentOf(node)}  `;
    if (kept.length === 0) return whole(render(value, indentOf(node)));
    if (isOnOneLine(node) && (added.length > 0 || kept.length < node.properties.length)) {
      return whole(`{ ${Object.entries(value).map(([key, each]) => `${keyText(key)}: ${render(each, inner, true)}`).join(', ')} }`);
    }
    // From the end of the property before, so its comment and comma go too.
    const removed = node.properties.flatMap((property, index) => kept.includes(property) ? []
      : [{ start: property.getFullStart(), end: node.properties[index + 1]?.getFullStart() ?? node.properties.end, text: '' }]);
    const end = node.properties.end;
    const comma = node.properties.hasTrailingComma || !kept.includes(node.properties[node.properties.length - 1]) ? '' : ',';
    const appended = added.map(([key, each]) => `\n${inner}${keyText(key)}: ${render(each, inner)},`).join('');
    return [
      ...kept.flatMap(property => editsTo(valueNode(property), value[keyOf(property)])),
      ...removed,
      ...added.length > 0 ? [{ start: end, end, text: `${comma}${appended}` }] : [],
    ];
  }

  if (ts.isArrayLiteralExpression(node) && Array.isArray(value)) {
    const elements = [...node.elements];
    if (elements.length === value.length && elements.every((element, index) => sameEntry(valueOf(element), value[index]))) {
      return elements.flatMap((element, index) => editsTo(element, value[index]));
    }
    // Entries added, removed or in another order: those that stay keep their text.
    const inner = `${indentOf(node)}  `;
    const texts = value.map(each =>
      elements.find(element => isDeepStrictEqual(valueOf(element), each))?.getText() ?? render(each, inner, true));
    return whole(isOnOneLine(node) ? `[${texts.join(', ')}]` : `[\n${texts.map(text => `${inner}${text},\n`).join('')}${indentOf(node)}]`);
  }

  // The banks have both quotes: a rewritten string keeps the ones it had.
  return whole(typeof value === 'string' && node.getText().startsWith('"') ? JSON.stringify(value) : render(value, indentOf(node)));
}

/// Whether two of an array's entries are the same one, perhaps edited: a
/// relay's are told by their problem.
function sameEntry(one: unknown, other: unknown): boolean {
  return isEntries(one) && isEntries(other) ? one.problemId === other.problemId : one === other;
}

/// `source` with its two maps saying what `bank` does.
function rewrite(source: string, name: string, bank: Bank): string {
  const { competitions, problems } = parseBank(source, name);
  const edits = [...editsTo(competitions, bank.competitions), ...editsTo(problems, bank.problems)];
  const updated = edits.sort((one, other) => other.start - one.start || other.end - one.end)
    .reduce((text, { start, end, text: replacement }) => text.slice(0, start) + replacement + text.slice(end), source);
  if (!isDeepStrictEqual(readBank(updated, name), bank)) throw new Error(`Updating ${name} went wrong, so nothing was written.`);
  return updated;
}

/// What an update did: the ids changed and added, and what is left to a person.
export interface BankUpdate {
  source: string;
  changed: string[];
  added: string[];
  /// Problems of the bank that a relay of it named before, and none does now.
  dropped: string[];
  /// What the bundle holds and this bank does not take, with the bank that holds it, if one does.
  left: { id: string; bank?: string }[];
}

/// The bank `name` of `sources`, all the banks' sources by name, as `bundle`
/// says it: the competitions and problems it holds, the competitions `ids`,
/// and the problems its relays name that no bank holds yet.
export function updateBank(sources: ReadonlyMap<string, string>, name: string, bundle: Bundle, ids: readonly CompetitionId[] = []): BankUpdate {
  const source = sources.get(name);
  if (source === undefined) throw new Error(`There is no bank ${name}: make it with npm run bank:from-bundle`);
  const before = readBank(source, name);
  const others = [...sources].filter(([other]) => other !== name).map(([other, text]) => [other, readBank(text, other)] as const);
  const holderOf = (id: string) => others.find(([, { competitions, problems }]) => id in competitions || id in problems)?.[0];

  const errors = ids.flatMap(id => {
    const holder = id in before.competitions ? name : holderOf(id);
    if (holder !== undefined) return [`${holder} holds ${id} already`];
    return id in bundle.competitions ? [] : [`The bundle holds no competition ${id}`];
  });
  const updated = <T>(held: Record<string, T>, from: Record<string, T>, added: readonly string[]) => Object.fromEntries(
    [...new Set([...Object.keys(held), ...added])].map(id => [id, from[id] ?? held[id]]));
  const competitions = errors.length > 0 ? before.competitions : updated(before.competitions, bundle.competitions, ids);
  const named = namedIn(competitions);
  const missing = [...named].filter(id => !(id in before.problems) && holderOf(id) === undefined);
  errors.push(...missing.filter(id => !(id in bundle.problems)).map(id => `A relay names the problem ${id}, which neither the bundle nor a bank holds`));
  if (errors.length > 0) throw new Error(errors.join('\n'));
  const problems = updated(before.problems, bundle.problems, missing);

  const was: Entries = { ...before.competitions, ...before.problems };
  const is: Entries = { ...competitions, ...problems };
  const namedBefore = namedIn(before.competitions);
  return {
    source: rewrite(source, name, { competitions, problems }),
    changed: Object.keys(was).filter(id => !isDeepStrictEqual(was[id], is[id])),
    added: Object.keys(is).filter(id => !(id in was)),
    dropped: Object.keys(problems).filter(id => namedBefore.has(id) && !named.has(id)),
    left: [...Object.keys(bundle.competitions), ...Object.keys(bundle.problems)].filter(id => !(id in is))
      .map(id => ({ id, bank: holderOf(id) })),
  };
}

function namedIn(competitions: Bank['competitions']): Set<string> {
  return new Set(Object.values(competitions).flatMap(({ relay }) => relay?.problems.map(({ problemId }) => problemId) ?? []));
}

/// Updates `<directory>/<name>.ts` from the bundle at `bundlePath`, and
/// returns what it did, as text to print.
export function writeUpdate(bundlePath: string, name: string, ids: readonly CompetitionId[], directory = BANKS): string {
  const bundle = readBundleFile(bundlePath);
  if (!existsSync(directory)) throw new Error(`${directory} does not exist`);
  const sources = new Map(readdirSync(directory).filter(file => file.endsWith('.ts'))
    .map(file => [file.slice(0, -'.ts'.length), readFileSync(join(directory, file), 'utf8')]));
  const { source, changed, added, dropped, left } = updateBank(sources, name, bundle, ids);
  if (changed.length + added.length > 0) writeFileSync(join(directory, `${name}.ts`), source);

  const list = (title: string, lines: string[]) => lines.length === 0 ? [] : ['', title, ...lines.map(line => `  ${line}`)];
  return [
    changed.length + added.length > 0 ? `Updated ${join(directory, `${name}.ts`)}. Read its diff before committing.` : `${name} says all of this already.`,
    ...list('Changed:', changed),
    ...list('Added:', added),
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
    console.log(writeUpdate(bundlePath, name, ids));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
