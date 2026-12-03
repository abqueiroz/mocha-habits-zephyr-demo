import { envSchema } from '../config/env.js';
import { runMigrations } from './run-migrations.js';

const { DATABASE_URL } = envSchema.pick({ DATABASE_URL: true }).parse(process.env);

try {
  await runMigrations(DATABASE_URL, (message) => console.log(`[migrate] ${message}`));
} catch (error) {
  console.error('[migrate] Migrations failed', error);
  process.exitCode = 1;
}
