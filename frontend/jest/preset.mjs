/**
 * The Jest setup every frontend package shares. A package's jest.config.js:
 *
 *   import { jestConfig } from '../../jest/preset.mjs'
 *   export default jestConfig('dom')    // UI and page tests: jsdom (+ fetch), Testing Library
 *   export default jestConfig('node')   // integration tests: Node + nock
 *
 * Jest runs in native ESM mode (`node --experimental-vm-modules`, see each
 * package's `test` script): the design system ships ES modules only, and in
 * this mode it loads as is. Babel only strips TypeScript and JSX from our code.
 * In ESM mode the `jest` object isn't a global: tests import it from
 * '@jest/globals'.
 *
 * Coverage (`test:coverage`): written to COVERAGE_DIR (the root script
 * scripts/coverage.mjs gives each package its own folder), else ./coverage.
 */
import { fileURLToPath } from 'node:url'

const here = (file) => fileURLToPath(new URL(file, import.meta.url))

// The demo user's timezone, which the recorded fixtures' dates follow, so a
// date never shifts by a day with the machine running the tests. Set here, in
// Jest's own process, before any test runs: inside a test file `process.env`
// is a copy, and changing TZ there doesn't reach Date or Intl.
process.env.TZ = 'America/Sao_Paulo'

/** @param {'dom' | 'node'} environment */
export function jestConfig(environment) {
  return {
    testEnvironment: environment === 'dom' ? here('./jsdom-env.mjs') : 'node',
    testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}'],
    extensionsToTreatAsEsm: ['.ts', '.tsx'],
    transform: {
      '^.+\\.[jt]sx?$': ['babel-jest', { configFile: here('./babel.config.cjs') }],
    },
    // The setup files live in this folder, outside any package: their imports
    // (Testing Library, jest-dom) resolve from the package under test.
    modulePaths: ['<rootDir>/node_modules'],
    moduleNameMapper: {
      '\\.css$': here('./style-stub.cjs'),
    },
    setupFiles: [here('./setup-env.js')],
    setupFilesAfterEnv: environment === 'dom' ? [here('./setup-dom.js')] : [],
    // Each test starts from a clean slate of mocks.
    restoreMocks: true,
    // Page tests render whole pages: more time than a unit test.
    testTimeout: 15_000,

    collectCoverageFrom: [
      'src/**/*.{ts,tsx}',
      '!src/**/*.test.{ts,tsx}',
      '!src/**/*.d.ts',
      // Wiring with no logic of its own: a remote's standalone entry (dev
      // only) and the one-line modules it exposes to the shell.
      '!src/main.tsx',
      '!src/exposes/**',
    ],
    coverageDirectory: process.env.COVERAGE_DIR ?? '<rootDir>/coverage',
    coverageReporters: ['text-summary', 'html', 'json-summary', 'json'],
  }
}
