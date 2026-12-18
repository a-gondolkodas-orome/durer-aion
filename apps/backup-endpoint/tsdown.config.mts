import { defineConfig } from 'tsdown'

// One bundle for both functions: CloudFormation points `backup-login` at
// `index.login` and `backup-upload` at `index.upload` (infra/backup-endpoint.yaml).
// The AWS SDK is bundled rather than taken from the Lambda runtime, so what runs
// is the version the suites ran against.
export default defineConfig({
  entry: { index: 'src/index.ts' },
  format: 'esm',
  platform: 'node',
  target: 'node22',
  outDir: 'dist',
  clean: true,
  deps: {
    alwaysBundle: ['@aws-sdk/client-s3'],
    // Everything the SDK pulls in is bundled too, on purpose: there is no
    // node_modules beside the function. Without this tsdown lists each of them.
    onlyBundle: false,
  },
  outputOptions: { comments: { jsdoc: false } },
})
