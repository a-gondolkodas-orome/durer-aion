import { AwsError } from './aws.ts';

/** A refusal the organiser can act on: printed as it is, with no stack trace. */
export class Refusal extends Error {}

const isArgsError = (error: unknown) =>
  error instanceof TypeError && 'code' in error && String(error.code).startsWith('ERR_PARSE_ARGS');

/** Runs a command, and on failure prints why and exits with 1. */
export function run(main: () => Promise<void>): void {
  main().catch((error: unknown) => {
    const known = error instanceof Refusal || error instanceof AwsError || isArgsError(error);
    console.error(known && error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
