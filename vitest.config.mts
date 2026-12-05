// .mts, not .ts: the root package.json is not a module, so Vite loads a .ts config as
// CommonJS and warns that the ESM syntax below will stop working once its native config
// loader becomes the default.
import { fileURLToPath } from 'node:url';
import { configDefaults, defineConfig } from 'vitest/config';

// The suites run against the packages' TypeScript sources, with no build in
// front of them — the CI test job installs and runs vitest, nothing more. The
// packages' exports maps do not resolve to their sources, so name them here
// outright, which also stops a stale `dist` on a developer's machine from being
// what the suites test.
const source = (file: string) =>
  fileURLToPath(new URL(`packages/${file}`, import.meta.url));

// The directories apps/strategy-practice's own vite config lists in its
// `test.include` — this app's source, and the package its engine moved out to.
// Kept out of the root project so each file has exactly one project.
const strategyPracticeProject = [
  'apps/strategy-practice/**',
  'packages/strategy-engine/**',
];

export default defineConfig({
  resolve: {
    // Anchored patterns, not string keys: a string key matches as a prefix too,
    // so `game` alone would send `game/bot` to `index.ts/bot`.
    alias: [
      { find: /^game$/, replacement: source('game/index.ts') },
      { find: /^game\/strategy$/, replacement: source('game/strategy.ts') },
      { find: /^game\/bot$/, replacement: source('game/bot.ts') },
      { find: /^game\/client$/, replacement: source('game/client.ts') },
      { find: /^game\/relay-judge$/, replacement: source('game/relay-judge.ts') },
      { find: /^schemas$/, replacement: source('schemas/index.ts') },
      { find: /^problem-bank$/, replacement: source('problem-bank/index.ts') },
      { find: /^problem-bank\/(.*)$/, replacement: source('problem-bank/$1.ts') },
      // The full entry loads React, MUI and the i18next setup; a node suite that
      // needs none of it imports `common-frontend/core` instead.
      { find: /^common-frontend$/, replacement: source('common-frontend/index.ts') },
      { find: /^common-frontend\/core$/, replacement: source('common-frontend/core.ts') },
    ],
  },
  test: {
    // The suites use `describe`, `it`, `expect`, `vi` and the hooks as globals,
    // never importing them; every workspace tsconfig lists `vitest/globals` in
    // its `types`, and ESLint forbids the import (eslint.config.mjs). Types such
    // as `Mock` have no global and are still imported with `import type`.
    globals: true,
    // Most suites are plain Node. Component tests opt into a DOM per file with
    // a `// @vitest-environment jsdom` docblock.
    environment: 'node',
    // Node 25 and later define a `localStorage` of their own, which is undefined
    // without `--localstorage-file`, and jsdom does not replace a global that is
    // already there — so every suite touching storage would read `undefined`.
    // Switching Node's off leaves jsdom's in place.
    execArgv: ['--no-experimental-webstorage'],
    include: ['{apps,packages}/*/src/**/*.test.{ts,tsx}', 'scripts/**/*.test.mjs'],
    // What decides which project owns a file is its path, not its name. The glob
    // above reaches into apps/strategy-practice and the package whose code moved
    // out of it, and those belong to the project below — which reads them
    // through its own aliases and setup file, and where the root project's node
    // environment would fail them on the first unresolved import.
    exclude: [...configDefaults.exclude, ...strategyPracticeProject],
    // Keeps the run's output to the report itself — see the file for how a test
    // that means to log opts out.
    setupFiles: ['./vitest/setup.mts'],
    // A spy a test leaves on outlives it in its file: a stubbed console method
    // then hides the next test's output from the check above. Restoring every
    // spy before each test leaves the setup file's recorder, which is assigned,
    // not spied, in place.
    restoreMocks: true,
    // apps/strategy-practice runs as a second project, under its own vite
    // config: its aliases, setup file and `isolate: false` are its own, and
    // apps/strategy-practice/AGENTS.md § How this app sits in the monorepo says
    // why the two configs stay separate.
    // `extends: true` keeps the options above for the root project only.
    projects: [
      { extends: true, test: { name: 'root' } },
      './apps/strategy-practice/vite.config.js',
    ],
  },
});
