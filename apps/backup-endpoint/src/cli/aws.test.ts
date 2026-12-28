import { existsSync, readFileSync } from 'node:fs';
import { AwsError, readStack, readTeamsJson, switchedOff, type Aws, type Stack } from './aws.ts';
import { probe } from './probe.ts';
import { deploy, NEEDED_CONCURRENCY, refusals } from './setup_stack.ts';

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

describe('readTeamsJson', () => {
  it('is undefined before the first, rather than any failure to read', () => {
    expect(readTeamsJson(fake({ 's3api list-objects-v2': () => '' }), stack)).toBeUndefined();
    expect(() => readTeamsJson(fake({ 's3api list-objects-v2': fail('AccessDenied') }), stack)).toThrow('AccessDenied');
    expect(readTeamsJson(fake({
      's3api list-objects-v2': () => JSON.stringify({ Contents: [{ Key: 'config/teams.json' }] }), 's3 cp': () => '{}',
    }), stack)).toBe('{}');
  });
});

describe('switchedOff', () => {
  const answers = (concurrency: string, policies: string[]) => fake({
    'lambda get-function-concurrency': () => concurrency,
    'lambda get-function-configuration': () => JSON.stringify({ Role: 'arn:aws:iam::1:role/b-UploadRole-X' }),
    'iam list-attached-role-policies': args => {
      expect(args).toContain('b-UploadRole-X');
      return JSON.stringify({ AttachedPolicies: policies.map(PolicyName => ({ PolicyName })) });
    },
  });

  it('finds either kill switch left on from an earlier round', () => {
    expect(switchedOff(answers('{"ReservedConcurrentExecutions":2}', ['AWSLambdaBasicExecutionRole']), stack)).toEqual([]);
    expect(switchedOff(answers('{"ReservedConcurrentExecutions":0}', []), stack)).toHaveLength(2);
    expect(switchedOff(answers('', ['b-UploadsOff-Y']), stack)).toEqual([expect.stringContaining('UploadsOff')]);
  });
});

describe('probe', () => {
  const answering = (login: string, upload: string) => vi.fn((url: string | URL | Request) =>
    Promise.resolve(new Response(JSON.stringify({ error: url === stack.loginUrl ? login : upload }), { status: 400 })));

  it('takes the refusals of working functions as working', async () => {
    expect(await probe(stack, answering('ROUND_CLOSED', 'BAD_TOKEN'))).toEqual([]);
    expect(await probe(stack, answering('WRONG_CODE', 'BAD_TOKEN'))).toEqual([]);
  });

  it('reports any other answer, and none', async () => {
    expect(await probe(stack, answering('TEAMS_UNAVAILABLE', 'CONFIG'))).toEqual([
      expect.stringContaining('TEAMS_UNAVAILABLE'), expect.stringContaining('CONFIG')]);
    expect(await probe(stack, () => Promise.reject(new Error('no route')))).toHaveLength(2);
  });
});

describe('the template', () => {
  it('gives the budget no name, so that a new BudgetEmail can replace it', () => {
    const template = readFileSync(new URL('../../../../infra/backup-endpoint.yaml', import.meta.url), 'utf8');
    expect(template.match(/^ *BudgetName:.*$/gm)).toEqual(['      BudgetName: !Ref Budget']);
  });
});

describe('setup', () => {
  const settings = (free: number) =>
    ({ 'lambda get-account-settings': () => JSON.stringify({ AccountLimit: { UnreservedConcurrentExecutions: free } }) });

  it('asks for the concurrency the template reserves, and the 100 AWS keeps', () => {
    const template = readFileSync(new URL('../../../../infra/backup-endpoint.yaml', import.meta.url), 'utf8');
    const reserved = [...template.matchAll(/^ {2}(?:Login|Upload)Concurrency:\n +Type: Number\n +Default: (\d+)$/gm)].map(match => Number(match[1]));
    expect(reserved).toHaveLength(2);
    expect(NEEDED_CONCURRENCY).toBe(reserved[0] + reserved[1] + 100);
  });

  it('refuses to create a stack that is missing a value or the concurrency', () => {
    expect(refusals(fake(settings(NEEDED_CONCURRENCY)), { PageOrigin: 'https://a.github.io', BudgetEmail: 'a@b.hu' })).toEqual([]);
    expect(refusals(fake(settings(10)), {})).toHaveLength(3);
  });

  function run(creating: boolean) {
    let overrides: string[] | undefined;
    let secretsFile: string | undefined;
    let listening = 0;
    const listeners = process.listenerCount('SIGINT');
    const aws = fake({
      's3api head-bucket': fail('An error occurred (404) when calling the HeadBucket operation: Not Found'),
      's3 mb': () => '', 'cloudformation package': () => '', 'cloudformation describe-stacks': () => described,
      'cloudformation deploy': args => {
        const file = args.find(arg => arg.startsWith('file://'));
        secretsFile = file?.slice('file://'.length);
        listening = process.listenerCount('SIGINT') - listeners;
        overrides = file === undefined ? undefined : JSON.parse(readFileSync(file.slice('file://'.length), 'utf8')) as string[];
        return '';
      },
    });
    deploy(aws, 'b', '1', 'eu-central-1', creating ? { PageOrigin: 'https://a.github.io', BudgetEmail: 'a@b.hu' } : {}, creating);
    const left = process.listenerCount('SIGINT') - listeners;
    return { overrides, secretsFile, listening, left, calls: JSON.stringify(aws.mock.calls) };
  }

  it('makes the secrets on creation, never in an argument', () => {
    const { overrides, calls } = run(true);
    const pepper = overrides?.find(line => line.startsWith('Pepper='))?.slice('Pepper='.length) ?? '';
    expect(pepper.length).toBeGreaterThanOrEqual(32);
    expect(overrides).toEqual(expect.arrayContaining(['PageOrigin=https://a.github.io', expect.stringMatching(/^TokenSecret=.{32}/)]));
    expect(calls).not.toContain(pepper);
  });

  it('outlives a Ctrl-C until the secrets\' file is gone', () => {
    const { secretsFile, listening, left } = run(true);
    expect(listening).toBe(1);
    expect(left).toBe(0);
    expect(existsSync(secretsFile ?? '')).toBe(false);
  });

  it('keeps the code in a bucket only this account can create', () => {
    expect(run(true).calls).toContain('s3://b-code-1-eu-central-1-an');
  });

  it('leaves every parameter as it is on a plain update, secrets above all', () => {
    expect(run(false).overrides).toBeUndefined();
  });
});
