import { Controller, Get, Inject } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { Public } from '../common/decorators/public.decorator.js';
import { DATABASE } from '../database/database.constants.js';
import type { Database } from '../database/database.types.js';

/** Open to health checks and pingers, which have no session. */
@Public()
@Controller('health')
export class HealthController {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  /** For a container healthcheck: the process is up, without touching the database. */
  @Get('live')
  live() {
    return { status: 'ok' };
  }

  /** The API reaches the database. */
  @Get()
  async ready() {
    await this.db.execute(sql`select 1`);
    return { status: 'ok', database: 'ok' };
  }
}
