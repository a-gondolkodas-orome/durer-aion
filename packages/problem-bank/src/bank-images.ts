#!/usr/bin/env node
// Lists the images of competitions, by competition, and checks that each opens:
//
//   npm run bank:images                      every bank
//   npm run bank:images -- edition-20-online the banks named
//   npm run bank:images -- <bundle.json>     an exported bundle's
//
// It answers which images a round uses, which their addresses do not
// (docs/DEPLOYMENT.md § Image uploads). Node runs it as it is, stripping its
// types, so it imports nothing at run time but Node's own and the banks.

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { Bank } from './registry';

const BANKS = fileURLToPath(new URL('../banks/', import.meta.url));

/// The image addresses each competition of `bank` uses, once each, in play
/// order. A problem the bank does not hold itself is looked up in `elsewhere`,
/// and one in no relay of the bank comes under its own id.
export function imagesOf(bank: Bank, elsewhere: Bank['problems'] = {}): Map<string, readonly string[]> {
  const imagesIn = (id: string) => Object.values((bank.problems[id] ?? elsewhere[id])?.content ?? {})
    .flatMap(content => content?.imageUrl ?? []);
  const relays = Object.entries(bank.competitions)
    .map(([id, { relay }]) => [id, relay?.problems.map(({ problemId }) => problemId) ?? []] as const);
  const used = new Set(relays.flatMap(([, problems]) => problems));
  const unused = Object.keys(bank.problems).filter(id => !used.has(id)).map(id => [id, [id]] as const);
  return new Map([...relays, ...unused]
    .map(([id, problems]) => [id, [...new Set(problems.flatMap(imagesIn))]] as const)
    .filter(([, images]) => images.length > 0));
}

/// Why each of `urls` that does not open does not, by address.
export async function brokenImages(urls: readonly string[], fetcher: typeof fetch = fetch): Promise<Map<string, string>> {
  const broken = new Map<string, string>();
  const waiting = [...new Set(urls)];
  const work = async () => {
    for (let url = waiting.pop(); url !== undefined; url = waiting.pop()) {
      try {
        const { ok, status } = await fetcher(url, { method: 'HEAD', signal: AbortSignal.timeout(10_000) });
        if (!ok) broken.set(url, String(status));
      } catch (error) {
        broken.set(url, error instanceof Error ? error.message : String(error));
      }
    }
  };
  await Promise.all(Array.from({ length: 10 }, work));
  return broken;
}

async function main(names: string[]): Promise<void> {
  const files = readdirSync(BANKS).filter(file => file.endsWith('.ts')).map(file => file.slice(0, -3));
  const banks = new Map(await Promise.all(files.map(async name =>
    [name, await import(pathToFileURL(join(BANKS, `${name}.ts`)).href) as Bank] as const)));
  const inCode = Object.assign({}, ...[...banks.values()].map(({ problems }) => problems)) as Bank['problems'];
  const asked = (names.length === 0 ? files : names).map(name =>
    banks.get(name) ?? JSON.parse(readFileSync(name, 'utf8')) as Bank);

  const images = asked.flatMap(bank => [...imagesOf(bank, inCode)]);
  const broken = await brokenImages(images.flatMap(([, urls]) => urls));
  for (const [id, urls] of images) {
    console.log(id);
    for (const url of urls) console.log(`  ${url}${broken.has(url) ? `  DOES NOT OPEN: ${broken.get(url)}` : ''}`);
  }
  console.log(`${new Set(images.flatMap(([, urls]) => urls)).size} images, ${broken.size} of which do not open.`);
  if (broken.size > 0) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main(process.argv.slice(2)).catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
