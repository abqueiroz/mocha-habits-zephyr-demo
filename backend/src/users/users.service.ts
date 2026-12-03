import { Inject, Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { eq } from 'drizzle-orm';
import type { Env } from '../config/env.js';
import { DATABASE } from '../database/database.constants.js';
import type { Database } from '../database/database.types.js';
import { users, type User } from '../database/schema.js';

/**
 * The demo has no sign-in: every request acts as one user, DEMO_USER_ID.
 * Rows still carry `user_id` everywhere, so adding authentication later only
 * changes where the id comes from (this service), not the queries.
 */
@Injectable()
export class UsersService implements OnModuleInit {
  private readonly logger = new Logger('Users');
  private readonly demoUserId: string;

  constructor(
    @Inject(DATABASE) private readonly db: Database,
    config: ConfigService<Env, true>,
  ) {
    this.demoUserId = config.get('DEMO_USER_ID', { infer: true });
  }

  /** The API works without the seed: the user exists from the first boot. */
  async onModuleInit() {
    const created = await this.db
      .insert(users)
      .values({ id: this.demoUserId, name: 'Visitante' })
      .onConflictDoNothing()
      .returning({ id: users.id });
    if (created.length) this.logger.log(`Created demo user ${this.demoUserId}`);
  }

  async current(): Promise<User> {
    const [user] = await this.db.select().from(users).where(eq(users.id, this.demoUserId));
    if (!user) throw new Error(`Demo user ${this.demoUserId} is missing`);
    return user;
  }

  async update(id: string, values: { name: string; timezone: string }) {
    const [user] = await this.db.update(users).set(values).where(eq(users.id, id)).returning();
    return user!;
  }
}
