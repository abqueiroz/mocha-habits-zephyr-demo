/**
 * Sample data for the demo user, from the command line (docker compose's
 * `seed` service, `pnpm db:seed`). `--reset` starts over. See seed-demo.ts.
 */
import { envSchema } from '../config/env.js';
import { seedDemoData } from './seed-demo.js';

const env = envSchema.pick({ DATABASE_URL: true, DEMO_USER_ID: true }).parse(process.env);

try {
  await seedDemoData({
    databaseUrl: env.DATABASE_URL,
    userId: env.DEMO_USER_ID,
    reset: process.argv.includes('--reset'),
    log: (message) => console.log(`[seed] ${message}`),
  });
} catch (error) {
  console.error('[seed] Failed', error);
  process.exitCode = 1;
}
