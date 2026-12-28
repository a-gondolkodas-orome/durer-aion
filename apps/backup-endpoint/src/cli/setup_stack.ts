import { randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AwsError, readStack, type Aws, type Stack } from './aws.ts';

const TEMPLATE = 'infra/backup-endpoint.yaml';

/** What the two functions reserve by default, and what AWS keeps unreserved. */
export const NEEDED_CONCURRENCY = 12 + 100;

/** The stack parameters an organiser gives; one left out of an update keeps its value. */
export interface SetupOptions {
  PageOrigin?: string;
  BudgetEmail?: string;
  BudgetUsd?: string;
  UrlGeneration?: string;
}

/** Why the stack cannot be created as asked; none means it can. */
export function refusals(aws: Aws, options: SetupOptions): string[] {
  const errors: string[] = [];
  if (options.PageOrigin === undefined) errors.push('Kell a --page-origin: a tartalék oldal címe útvonal nélkül, például https://example.github.io.');
  if (options.BudgetEmail === undefined) errors.push('Kell a --budget-email: ő kap levelet, ha a költségkeret betelik.');
  const { AccountLimit } = JSON.parse(aws(['lambda', 'get-account-settings', '--output', 'json'])) as
    { AccountLimit: { UnreservedConcurrentExecutions: number } };
  if (AccountLimit.UnreservedConcurrentExecutions < NEEDED_CONCURRENCY) {
    errors.push(`A fiók szabad Lambda-párhuzamossága ${AccountLimit.UnreservedConcurrentExecutions}, legalább ${NEEDED_CONCURRENCY} kell. `
      + 'Kérj többet: Service Quotas → AWS Lambda → Concurrent executions.');
  }
  return errors;
}

function ensureCodeBucket(aws: Aws, bucket: string) {
  try {
    aws(['s3api', 'head-bucket', '--bucket', bucket]);
  } catch (error) {
    if (!(error instanceof AwsError && error.message.includes('404'))) throw error;
    // Private by default, as every new bucket is. `mb` reads the `-an` in the name.
    aws(['s3', 'mb', `s3://${bucket}`]);
  }
}

/** Creates the stack, or updates it to this checkout's code and template. The
 * two secrets are made here, on creation, and only the stack keeps them. */
export function deploy(aws: Aws, name: string, account: string, region: string, options: SetupOptions, creating: boolean): Stack {
  // `<account>-<region>-an` names S3's account regional namespace, where only this
  // account can create a bucket: nobody can take the name first and swap the code.
  const bucket = `${name}-code-${account}-${region}-an`;
  ensureCodeBucket(aws, bucket);
  const secret = () => randomBytes(32).toString('base64');
  const parameters = { ...options, ...(creating && { Pepper: secret(), TokenSecret: secret() }) };
  // Readable by this user alone, and gone afterwards: the secrets go to the CLI
  // in a file, as its arguments show in the process list.
  const directory = mkdtempSync(join(tmpdir(), 'backup-setup-'));
  // A signal would end the process before `finally`, leaving the secrets behind. With a
  // listener it does not: a Ctrl-C still ends `aws`, which fails the step it interrupts.
  const signals = ['SIGINT', 'SIGHUP', 'SIGTERM'] as const;
  const survive = () => undefined;
  for (const signal of signals) process.on(signal, survive);
  try {
    const packaged = join(directory, 'template.yaml');
    const overrides = join(directory, 'parameters.json');
    writeFileSync(overrides, JSON.stringify(Object.entries(parameters)
      .filter(([, value]) => value !== undefined).map(([key, value]) => `${key}=${value}`)), { mode: 0o600 });
    aws(['cloudformation', 'package', '--template-file', TEMPLATE, '--s3-bucket', bucket, '--output-template-file', packaged]);
    aws(['cloudformation', 'deploy', '--stack-name', name, '--template-file', packaged, '--capabilities', 'CAPABILITY_IAM',
      '--no-fail-on-empty-changeset',
      // An empty list is refused, and an update may change no parameter.
      ...(Object.values(parameters).some(value => value !== undefined) ? ['--parameter-overrides', `file://${overrides}`] : [])]);
  } finally {
    rmSync(directory, { recursive: true, force: true });
    for (const signal of signals) process.off(signal, survive);
  }
  const stack = readStack(aws, name);
  if (stack === undefined) throw new Error(`A(z) ${name} stack nem jött létre.`);
  return stack;
}
