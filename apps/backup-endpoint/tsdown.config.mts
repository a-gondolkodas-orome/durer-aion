import { defineConfig } from 'tsdown'

// This whole folder is what gets zipped for Lambda, so nothing else may be built into it.
// The AWS SDK is bundled rather than taken from the Lambda runtime, so what runs
// is the version the suites ran against.
export default defineConfig({
  platform: 'node',
  clean: true,
  outputOptions: { comments: { jsdoc: false } },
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
})
