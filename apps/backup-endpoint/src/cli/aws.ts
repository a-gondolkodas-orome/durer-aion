import { spawnSync } from 'node:child_process';

/** Runs the AWS CLI and returns its output; throws `AwsError` when it fails.
 * The CLI rather than the SDK, so the organiser's sign-in, region and profile
 * are whatever `aws` itself uses. */
export type Aws = (args: readonly string[], input?: string) => string;

export class AwsError extends Error {}

export const aws: Aws = (args, input) => {
  // Outputs hold secrets and team names, so nothing of them is printed here.
  const { status, stdout, stderr, error } = spawnSync('aws', args, { input, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (error !== undefined) {
    throw new AwsError('code' in error && error.code === 'ENOENT'
      ? 'Az AWS CLI (aws) nincs telepítve.' : error.message);
  }
  if (status !== 0) throw new AwsError(stderr.trim() || `aws ${args.slice(0, 2).join(' ')}: ${status}`);
  return stdout;
};

const json = (aws: Aws, args: readonly string[]): unknown => {
  const text = aws([...args, '--output', 'json']);
  return text.trim() === '' ? {} : JSON.parse(text);
};

export interface Stack {
  bucket: string;
  loginUrl: string;
  uploadUrl: string;
  loginFunction: string;
  uploadFunction: string;
}

/** The stack's outputs, or undefined while there is no such stack. */
export function readStack(aws: Aws, name: string): Stack | undefined {
  let described: { Stacks: { StackStatus: string, Outputs?: { OutputKey: string, OutputValue: string }[] }[] };
  try {
    described = json(aws, ['cloudformation', 'describe-stacks', '--stack-name', name]) as typeof described;
  } catch (error) {
    if (error instanceof AwsError && error.message.includes('does not exist')) return undefined;
    throw error;
  }
  const [{ StackStatus, Outputs = [] }] = described.Stacks;
  const output = (key: string) => {
    const value = Outputs.find(({ OutputKey }) => OutputKey === key)?.OutputValue;
    if (value === undefined) {
      throw new Error(`A(z) ${name} stack nincs kész (${StackStatus}), nincs ${key} kimenete. `
        + 'Nézd meg a CloudFormation konzolon; ha ROLLBACK_COMPLETE, töröld, és futtasd újra a backup-round:setup-aws parancsot.');
    }
    return value;
  };
  return {
    bucket: output('BucketName'),
    loginUrl: output('LoginUrl'), uploadUrl: output('UploadUrl'),
    loginFunction: output('LoginFunction'), uploadFunction: output('UploadFunction'),
  };
}

/** The pepper the login function hashes codes with: only the function holds
 * it, so no organiser has to keep or type it. */
export function readPepper(aws: Aws, { loginFunction }: Stack): string {
  const { Environment } = json(aws, ['lambda', 'get-function-configuration', '--function-name', loginFunction]) as
    { Environment?: { Variables?: Record<string, string> } };
  const pepper = Environment?.Variables?.PEPPER;
  if (pepper === undefined) throw new Error(`A(z) ${loginFunction} függvénynek nincs PEPPER változója.`);
  return pepper;
}

/** What still stops the endpoint after an earlier round: a kill switch nobody
 * turned back. Either would otherwise come to light only in the round. */
export function switchedOff(aws: Aws, stack: Stack): string[] {
  const problems: string[] = [];
  for (const name of [stack.loginFunction, stack.uploadFunction]) {
    const { ReservedConcurrentExecutions } = json(aws, ['lambda', 'get-function-concurrency', '--function-name', name]) as
      { ReservedConcurrentExecutions?: number };
    if (ReservedConcurrentExecutions === 0) problems.push(`A(z) ${name} függvény le van állítva (reserved concurrency 0).`);
  }
  const { Role } = json(aws, ['lambda', 'get-function-configuration', '--function-name', stack.uploadFunction]) as { Role: string };
  const { AttachedPolicies } = json(aws, ['iam', 'list-attached-role-policies', '--role-name', Role.slice(Role.lastIndexOf('/') + 1)]) as
    { AttachedPolicies: { PolicyName: string }[] };
  if (AttachedPolicies.some(({ PolicyName }) => PolicyName.includes('UploadsOff'))) {
    problems.push('A költségkeret leállította a feltöltést: az UploadsOff policy a feltöltő szerepkörén van.');
  }
  return problems;
}

const TEAMS_KEY = 'config/teams.json';

/** The teams.json now in the bucket; undefined before the first. */
export function readTeamsJson(aws: Aws, { bucket }: Stack): string | undefined {
  const { Contents = [] } = json(aws, ['s3api', 'list-objects-v2', '--bucket', bucket, '--prefix', TEAMS_KEY]) as
    { Contents?: { Key: string }[] };
  return Contents.some(({ Key }) => Key === TEAMS_KEY) ? aws(['s3', 'cp', `s3://${bucket}/${TEAMS_KEY}`, '-']) : undefined;
}

export function writeTeamsJson(aws: Aws, { bucket }: Stack, text: string): void {
  aws(['s3', 'cp', '-', `s3://${bucket}/${TEAMS_KEY}`, '--content-type', 'application/json'], text);
}
