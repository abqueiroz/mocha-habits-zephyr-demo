import { z } from 'zod';

/** The demo has no sign-in: every request acts as this user (see UsersService). */
export const DEFAULT_DEMO_USER_ID = '00000000-0000-4000-8000-000000000001';

/** The demo user's fixed placeholder address, shown (disabled) in Settings. */
export const DEMO_USER_EMAIL = 'visitante@mocha.demo';

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3333),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  /** Comma-separated origins allowed to call the API from a browser. */
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:3000,http://localhost:3001,http://localhost:3002')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),
  DEMO_USER_ID: z.uuid().default(DEFAULT_DEMO_USER_ID),
  /** Apply pending migrations before the API starts, in the same process. */
  RUN_MIGRATIONS: z.stringbool().default(false),
});

export type Env = z.output<typeof envSchema>;
