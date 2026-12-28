import { createInterface } from 'node:readline/promises';
import { AwsError } from './aws.ts';

/** A refusal the organiser can act on: printed as it is, with no stack trace. */
export class Refusal extends Error {}

const isArgsError = (error: unknown) =>
  error instanceof TypeError && 'code' in error && String(error.code).startsWith('ERR_PARSE_ARGS');

/** Asks the organiser to go on; throws unless the answer is `i`. The end of the
 * input is a no: `question` alone would then never settle. */
export async function confirm(question: string): Promise<void> {
  const prompt = createInterface({ input: process.stdin, output: process.stderr });
  const ended = new Promise<string>(resolve => prompt.once('close', () => { resolve(''); }));
  const answer = await Promise.race([prompt.question(`${question} (i/N) `), ended]);
  prompt.close();
  if (answer.trim().toLowerCase() !== 'i') throw new Refusal('Nem történt semmi.');
}

/** Runs a command, and on failure prints why and exits with 1. */
export function run(main: () => Promise<void>): void {
  main().catch((error: unknown) => {
    const known = error instanceof Refusal || error instanceof AwsError || isArgsError(error);
    console.error(known && error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
