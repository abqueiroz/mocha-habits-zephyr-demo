import { z } from 'zod';

/** The demo account the seed fills with sample data (see database/seed-demo.ts). */
export const DEFAULT_DEMO_USER_ID = '00000000-0000-4000-8000-000000000001';

/** The demo account's sign-in, shown on the login screen so anyone can try the app. */
export const DEMO_USER_EMAIL = 'guest@mocha.demo';
export const DEFAULT_DEMO_PASSWORD = 'mocha-demo';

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

/** The variables, field by field (`envFields.pick(...)` for scripts that need a few). */
export const envFields = z.object({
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
  /** The demo account's password, set by the seed. */
  DEMO_PASSWORD: z.string().min(8).default(DEFAULT_DEMO_PASSWORD),
  /**
   * How e-mail goes out (sign-up codes, password-reset links): through
   * Brevo's HTTP API, or printed in the log for local use. As in Mocha.
   */
  MAIL_TRANSPORT: z.enum(['log', 'brevo']).default('log'),
  BREVO_API_KEY: z.string().trim().min(1).optional(),
  /** Sender address, verified in Brevo. */
  MAIL_FROM: z.email().optional(),
  /** The app's address (the shell): password-reset links open there. */
  APP_URL: z.url({ protocol: /^https?$/ }).default('http://localhost:3000'),
  /**
   * Proxy hops in front of the API whose X-Forwarded-For is trusted, so the
   * rate limit sees the client's address, not the proxy's (Render: 1).
   */
  TRUST_PROXY: z.coerce.number().int().min(0).max(10).default(0),
});

/** The whole environment, checked together: Brevo needs its key and sender. */
export const envSchema = envFields.superRefine((env, context) => {
  if (env.MAIL_TRANSPORT !== 'brevo') return;
  for (const key of ['BREVO_API_KEY', 'MAIL_FROM'] as const) {
    if (!env[key]) {
      context.addIssue({
        code: 'custom',
        path: [key],
        message: `${key} is required with MAIL_TRANSPORT=brevo`,
      });
    }
  }
});

export type Env = z.output<typeof envSchema>;
