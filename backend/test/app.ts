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
import { DEFAULT_DEMO_PASSWORD, DEFAULT_DEMO_USER_ID, DEMO_USER_EMAIL } from '../src/config/env.js';
import { seedDemoData } from '../src/database/seed-demo.js';

export type Api = ReturnType<typeof request>;

/** Sends requests as a signed-in person once `signIn()` ran (Authorization: Bearer). */
function withToken(agent: Api, getToken: () => string | undefined): Api {
  return new Proxy(agent, {
    get(target, property, receiver) {
      const value = Reflect.get(target, property, receiver);
      if (typeof value !== 'function' || !['get', 'post', 'put', 'patch', 'delete'].includes(String(property))) {
        return value;
      }
      return (...args: unknown[]) => {
        const test = value.apply(target, args);
        const token = getToken();
        return token ? test.set('Authorization', `Bearer ${token}`) : test;
      };
    },
  });
}

export interface TestApp {
  app: INestApplication;
  /** Requests as the signed-in person (after signIn). */
  api: () => Api;
  /** Requests without a session. */
  anonymous: () => Api;
  /** Signs in (the demo account by default) and keeps the token for api(). */
  signIn: (email?: string, password?: string) => Promise<string>;
}

export async function createApp(): Promise<TestApp> {
  const databaseUrl = inject('databaseUrl');
  // Before AppModule is imported: ConfigModule.forRoot() reads and validates
  // the environment at import time, and would otherwise take DATABASE_URL
  // from backend/.env, the demo's own database.
  process.env.DATABASE_URL = databaseUrl;
  // The CORS rules under test (a Zephyr wildcard and a dev server), whatever .env says.
  process.env.CORS_ORIGINS = 'https://*.zephyrcloud.app,http://localhost:3000';
  // E-mail goes to the log; tests read what was sent by spying on MailService.
  process.env.MAIL_TRANSPORT = 'log';
  process.env.APP_URL = 'https://app.example';
  const { AppModule } = await import('../src/app.module.js');

  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  if (moduleRef.get(ConfigService).get('DATABASE_URL') !== databaseUrl) {
    throw new Error('The e2e app is not on the throwaway database; refusing to run.');
  }
  const app = moduleRef.createNestApplication({ logger: false });
  configureApp(app);
  await app.init();

  let token: string | undefined;
  const anonymous = () => request(app.getHttpServer());
  const signIn = async (email = DEMO_USER_EMAIL, password = DEFAULT_DEMO_PASSWORD) => {
    const { body } = await anonymous()
      .post('/api/auth/login')
      .send({ email, password, timezone: 'America/Sao_Paulo' })
      .expect(200);
    token = body.token as string;
    return token;
  };
  return { app, api: () => withToken(anonymous(), () => token), anonymous, signIn };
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
