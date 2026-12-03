import { Global, Inject, Logger, Module, OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import type { Env } from '../config/env.js';
import { DATABASE, PG_POOL } from './database.constants.js';
import type { Database } from './database.types.js';
import * as schema from './schema.js';

@Global()
@Module({
  providers: [
    {
      provide: PG_POOL,
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) =>
        new Pool({
          connectionString: config.get('DATABASE_URL', { infer: true }),
          // One API container. On Lambda (later) this drops to 1 per
          // container, and an RDS Proxy absorbs the multiplication.
          max: 5,
          connectionTimeoutMillis: 10_000,
        }),
    },
    {
      provide: DATABASE,
      inject: [PG_POOL],
      useFactory: (pool: Pool): Database => drizzle({ client: pool, schema }),
    },
  ],
  exports: [DATABASE],
})
export class DatabaseModule implements OnApplicationShutdown {
  private readonly logger = new Logger('Database');

  constructor(@Inject(PG_POOL) private readonly pool: Pool) {
    // Without a listener, an idle client dropped by the server crashes the process.
    this.pool.on('error', (error) => this.logger.error(`Idle client failed: ${error.message}`));
  }

  async onApplicationShutdown() {
    await this.pool.end();
  }
}
