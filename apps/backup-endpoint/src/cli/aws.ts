import { spawnSync } from 'node:child_process';

/** Runs the AWS CLI and returns its output; throws `AwsError` when it fails.
 * The CLI rather than the SDK, so the organiser's sign-in, region and profile
 * are whatever `aws` itself uses. */
export type Aws = (args: readonly string[]) => string;

export class AwsError extends Error {}

export const aws: Aws = args => {
  // Outputs hold secrets, so nothing of them is printed here.
  const { status, stdout, stderr, error } = spawnSync('aws', args, { encoding: 'utf8' });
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
        + 'Nézd meg a CloudFormation konzolon; ha ROLLBACK_COMPLETE, töröld, és futtasd újra a backup:setup parancsot.');
    }
    return value;
  };
  return {
    bucket: output('BucketName'),
    loginUrl: output('LoginUrl'), uploadUrl: output('UploadUrl'),
    loginFunction: output('LoginFunction'), uploadFunction: output('UploadFunction'),
  };
}
