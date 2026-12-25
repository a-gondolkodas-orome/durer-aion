import { readFileSync } from 'node:fs';
import { AwsError, readStack, type Aws, type Stack } from './aws.ts';
import { deploy, refusals } from './setup_stack.ts';

const stack: Stack = {
  bucket: 'uploads', loginUrl: 'https://login.example/', uploadUrl: 'https://upload.example/',
  loginFunction: 'b-login', uploadFunction: 'b-upload',
};
const described = JSON.stringify({ Stacks: [{ StackStatus: 'CREATE_COMPLETE', Outputs: Object.entries({
  BucketName: stack.bucket, LoginUrl: stack.loginUrl, UploadUrl: stack.uploadUrl,
  LoginFunction: stack.loginFunction, UploadFunction: stack.uploadFunction,
}).map(([OutputKey, OutputValue]) => ({ OutputKey, OutputValue })) }] });

/** An `aws` answering by the command's first two words. */
const fake = (answers: Record<string, (args: readonly string[]) => string>) => vi.fn<Aws>(args => {
  const answer = answers[args.slice(0, 2).join(' ')];
  if (answer === undefined) throw new Error(`unexpected: aws ${args.join(' ')}`);
  return answer(args);
});
const fail = (message: string) => () => { throw new AwsError(message); };

describe('readStack', () => {
  it('reads the outputs, and tells a missing stack from a failure', () => {
    expect(readStack(fake({ 'cloudformation describe-stacks': () => described }), 'b')).toEqual(stack);
    expect(readStack(fake({ 'cloudformation describe-stacks': fail('Stack with id b does not exist') }), 'b')).toBeUndefined();
    expect(() => readStack(fake({ 'cloudformation describe-stacks': fail('ExpiredToken') }), 'b')).toThrow('ExpiredToken');
    expect(() => readStack(fake({ 'cloudformation describe-stacks': () =>
      JSON.stringify({ Stacks: [{ StackStatus: 'ROLLBACK_COMPLETE' }] }) }), 'b')).toThrow(/ROLLBACK_COMPLETE/);
  });

  it('reads outputs the template has', () => {
    const template = readFileSync(new URL('../../../../infra/backup-endpoint.yaml', import.meta.url), 'utf8');
    const outputs = template.slice(template.indexOf('\nOutputs:'));
    for (const key of ['BucketName', 'LoginUrl', 'UploadUrl', 'LoginFunction', 'UploadFunction']) expect(outputs).toContain(`\n  ${key}:\n`);
  });
});

describe('setup', () => {
  const settings = (free: number) =>
    ({ 'lambda get-account-settings': () => JSON.stringify({ AccountLimit: { UnreservedConcurrentExecutions: free } }) });

  it('refuses to create a stack that is missing a value or the concurrency', () => {
    expect(refusals(fake(settings(112)), { PageOrigin: 'https://a.github.io', BudgetEmail: 'a@b.hu' })).toEqual([]);
    expect(refusals(fake(settings(10)), {})).toHaveLength(3);
  });

  function run(creating: boolean) {
    let overrides: string[] | undefined;
    const aws = fake({
      's3api head-bucket': fail('An error occurred (404) when calling the HeadBucket operation: Not Found'),
      's3 mb': () => '', 'cloudformation package': () => '', 'cloudformation describe-stacks': () => described,
      'cloudformation deploy': args => {
        const file = args.find(arg => arg.startsWith('file://'));
        overrides = file === undefined ? undefined : JSON.parse(readFileSync(file.slice('file://'.length), 'utf8')) as string[];
        return '';
      },
    });
    deploy(aws, 'b', '1', 'eu-central-1', creating ? { PageOrigin: 'https://a.github.io', BudgetEmail: 'a@b.hu' } : {}, creating);
    return { overrides, calls: JSON.stringify(aws.mock.calls) };
  }

  it('makes the secrets on creation, never in an argument', () => {
    const { overrides, calls } = run(true);
    const pepper = overrides?.find(line => line.startsWith('Pepper='))?.slice('Pepper='.length) ?? '';
    expect(pepper.length).toBeGreaterThanOrEqual(32);
    expect(overrides).toEqual(expect.arrayContaining(['PageOrigin=https://a.github.io', expect.stringMatching(/^TokenSecret=.{32}/)]));
    expect(calls).not.toContain(pepper);
  });

  it('leaves every parameter as it is on a plain update, secrets above all', () => {
    expect(run(false).overrides).toBeUndefined();
  });
});
