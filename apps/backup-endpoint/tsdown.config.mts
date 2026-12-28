import { defineConfig } from 'tsdown'

const common = {
  platform: 'node',
  clean: true,
  outputOptions: { comments: { jsdoc: false } },
} as const;

export default defineConfig([
  // One bundle for both functions: CloudFormation points `<stack>-login` at
  // `index.login` and `<stack>-upload` at `index.upload` (infra/backup-endpoint.yaml),
  // and zips this whole folder, so nothing else may be built into it.
  // The AWS SDK is bundled rather than taken from the Lambda runtime, so what runs
  // is the version the suites ran against.
  {
    ...common,
    entry: { index: 'src/index.ts' },
    format: 'esm',
    target: 'node24',
    outDir: 'dist/lambda',
    deps: {
      alwaysBundle: ['@aws-sdk/client-s3'],
      // Everything the SDK pulls in is bundled too, on purpose: there is no
      // node_modules beside the function. Without this tsdown lists each of them.
      onlyBundle: false,
    },
  },
  // The organisers' commands, run from the checkout: what npm installs stays
  // external, the workspace's own source is bundled, as in the backend's build
  // and for its reasons.
  {
    ...common,
    entry: { setup_aws: 'src/cli/setup_aws.ts', prepare_teams: 'src/cli/prepare_teams.ts', score: 'src/cli/score.ts' },
    format: 'cjs',
    fixedExtension: false,
    outDir: 'dist/cli',
    deps: {
      neverBundle: true,
      alwaysBundle: ['game', 'game/relay-judge', 'schemas', 'problem-bank', /^problem-bank\/banks\//],
      resolveDepSubpath: false,
    },
  },
])
