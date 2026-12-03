import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/database/schema.ts',
  out: './drizzle',
  // Only `drizzle-kit studio` connects; `generate` works offline.
  dbCredentials: { url: process.env.DATABASE_URL ?? 'postgres://mocha:mocha@localhost:5442/mocha_demo' },
});
