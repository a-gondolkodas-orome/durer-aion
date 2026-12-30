// .mts, not .ts: the root package.json is not a module, so Vite loads a .ts config as
// CommonJS and warns that the ESM syntax below will stop working once its native config
// loader becomes the default.
import { configDefaults, defineConfig } from 'vitest/config';

// The directories apps/strategy-practice's own vite config lists in its
// `test.include` — this app's source, and the package its engine moved out to.
// Kept out of the root project so each file has exactly one project.
const strategyPracticeProject = [
  'apps/strategy-practice/**',
  'packages/strategy-engine/**',
];

export default defineConfig({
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
