/**
 * The real API for e2e tests: AppModule configured as main.ts does, on the
 * throwaway database from global-setup.ts, served through supertest.
 */
import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { inject } from 'vitest';
import { configureApp } from '../src/app.setup.js';
import { DEFAULT_DEMO_USER_ID } from '../src/config/env.js';
import { seedDemoData } from '../src/database/seed-demo.js';

export type Api = ReturnType<typeof request>;

export async function createApp(): Promise<{ app: INestApplication; api: () => Api }> {
  const databaseUrl = inject('databaseUrl');
  // Before AppModule is imported: ConfigModule.forRoot() reads and validates
  // the environment at import time, and would otherwise take DATABASE_URL
  // from backend/.env, the demo's own database.
  process.env.DATABASE_URL = databaseUrl;
  // The CORS rules under test (a Zephyr wildcard and a dev server), whatever .env says.
  process.env.CORS_ORIGINS = 'https://*.zephyrcloud.app,http://localhost:3000';
  const { AppModule } = await import('../src/app.module.js');

  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  if (moduleRef.get(ConfigService).get('DATABASE_URL') !== databaseUrl) {
    throw new Error('The e2e app is not on the throwaway database; refusing to run.');
  }
  const app = moduleRef.createNestApplication({ logger: false });
  configureApp(app);
  await app.init();
  return { app, api: () => request(app.getHttpServer()) };
}

/** The demo user back to the seed's sample data: each test file starts from it. */
export function resetDemoData() {
  return seedDemoData({
    databaseUrl: inject('databaseUrl'),
    userId: DEFAULT_DEMO_USER_ID,
    reset: true,
    log: () => {},
  });
}
