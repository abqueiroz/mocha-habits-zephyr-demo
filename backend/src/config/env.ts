import { z } from 'zod';

/** The demo has no sign-in: every request acts as this user (see UsersService). */
export const DEFAULT_DEMO_USER_ID = '00000000-0000-4000-8000-000000000001';

/** The demo user's fixed placeholder address, shown (disabled) in Settings. */
export const DEMO_USER_EMAIL = 'guest@mocha.demo';

/**
 * An exact origin stays a string. One with `*` becomes a RegExp in which each
 * `*` matches a single DNS label (letters, digits, hyphens), never a dot, so
 * `https://*.zephyrcloud.app` cannot match `https://zephyrcloud.app.evil.com`.
 */
export function originMatcher(origin: string): string | RegExp {
  if (!origin.includes('*')) return origin;
  const pattern = origin
    .split('*')
    .map((part) => part.replace(/[.+?^${}()|[\]\\/]/g, '\\$&'))
    .join('[a-z0-9-]+');
  return new RegExp(`^${pattern}$`);
}

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3333),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  /**
   * Comma-separated origins allowed to call the API from a browser. A `*`
   * stands for one subdomain label (`https://*.zephyrcloud.app`): Zephyr
   * serves every deployed version from its own subdomain.
   */
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:3000,http://localhost:3001,http://localhost:3002')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean)
        .map(originMatcher),
    ),
  DEMO_USER_ID: z.uuid().default(DEFAULT_DEMO_USER_ID),
  /** Apply pending migrations before the API starts, in the same process. */
  RUN_MIGRATIONS: z.stringbool().default(false),
  /**
   * Fill the demo user with sample data before the API starts (after the
   * migrations), for hosts with no separate step (Render's free plan).
   * Idempotent: a user that already has goals is left alone.
   */
  RUN_SEED: z.stringbool().default(false),
});

export type Env = z.output<typeof envSchema>;
