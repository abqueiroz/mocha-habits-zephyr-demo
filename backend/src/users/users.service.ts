import { Inject, Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AccountUpdateInput } from '@mocha-demo/api-types';
import { eq } from 'drizzle-orm';
import { generatePublicId } from '../common/public-id.js';
import { DEMO_USER_EMAIL, type Env } from '../config/env.js';
import { DATABASE } from '../database/database.constants.js';
import type { Database } from '../database/database.types.js';
import { users, type User } from '../database/schema.js';

/** Who a request acts as: Mocha's `AuthUser`, here always the demo user. */
export type CurrentUser = User;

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
      .values({
        id: this.demoUserId,
        publicId: generatePublicId(),
        name: 'Visitante',
        email: DEMO_USER_EMAIL,
      })
      .onConflictDoNothing()
      .returning({ id: users.id });
    if (created.length) this.logger.log(`Created demo user ${this.demoUserId}`);
  }

  async current(): Promise<CurrentUser> {
    const [user] = await this.db.select().from(users).where(eq(users.id, this.demoUserId));
    if (!user) throw new Error(`Demo user ${this.demoUserId} is missing`);
    return user;
  }

  /** Mocha's `updateAccount`: the name from Settings, the timezone the app syncs. */
  async updateAccount(user: CurrentUser, { name, timezone }: AccountUpdateInput): Promise<CurrentUser> {
    const changes: Partial<Pick<User, 'name' | 'timezone'>> = {};
    if (name !== undefined && name !== user.name) changes.name = name;
    if (timezone !== undefined && timezone !== user.timezone) changes.timezone = timezone;
    if (Object.keys(changes).length === 0) return user;

    const [updated] = await this.db.update(users).set(changes).where(eq(users.id, user.id)).returning();
    if (changes.name) this.logger.log(`User ${user.publicId} changed their name`);
    if (changes.timezone) this.logger.log(`User ${user.publicId} moved to timezone ${changes.timezone}`);
    return updated!;
  }
}
