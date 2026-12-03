import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';

/**
 * Applies pending migrations from `drizzle/` (relative to the working
 * directory) with a connection of its own, closed at the end.
 */
export async function runMigrations(databaseUrl: string, log: (message: string) => void) {
  const pool = new Pool({ connectionString: databaseUrl, max: 1 });
  try {
    log('Applying migrations');
    await migrate(drizzle({ client: pool }), { migrationsFolder: 'drizzle' });
    log('Migrations applied');
  } finally {
    await pool.end();
  }
}
