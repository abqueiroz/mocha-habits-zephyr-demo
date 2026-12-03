import { defineConfig } from 'vitest/config';

/*
 * Two projects:
 * - unit: pure functions (dates, scoring, objectives, badges, env), always.
 * - e2e: the whole API over HTTP (supertest) against a real Postgres, only
 *   when E2E_DATABASE_URL points at a server where a throwaway database can
 *   be created (test/global-setup.ts). Locally: the docker compose `db`,
 *   which `pnpm test:coverage` starts.
 *
 * Nest injects by constructor type, which needs decorator metadata: oxc
 * (Vite's transformer) emits it here as tsc does in the build.
 */
const e2e = Boolean(process.env.E2E_DATABASE_URL);

export default defineConfig({
  oxc: { decorator: { legacy: true, emitDecoratorMetadata: true } },
  test: {
    globals: true,
    projects: [
      { extends: true, test: { name: 'unit', include: ['src/**/*.spec.ts'] } },
      ...(e2e
        ? [
            {
              extends: true,
              test: {
                name: 'e2e',
                include: ['test/**/*.e2e-spec.ts'],
                globalSetup: ['test/global-setup.ts'],
                // One database, one demo user: files run one after another.
                fileParallelism: false,
                testTimeout: 20_000,
                hookTimeout: 60_000,
              },
            },
          ]
        : []),
    ],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.spec.ts'],
      reporter: ['text-summary', 'html', 'json-summary', 'json'],
      reportsDirectory: process.env.COVERAGE_DIR ?? 'coverage',
    },
  },
});
