import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import type { Env } from './config/env.js';

/** Everything main.ts and the e2e tests configure the same way. */
export function configureApp(app: INestApplication) {
  const config = app.get<ConfigService<Env, true>>(ConfigService);

  // Behind Render's proxy: the client's address comes in X-Forwarded-For, and
  // the rate limit counts per client, not per proxy.
  const trustProxy = config.get('TRUST_PROXY', { infer: true });
  if (trustProxy > 0) app.getHttpAdapter().getInstance().set('trust proxy', trustProxy);

  // Security headers. The API only serves JSON, so the strict defaults cost nothing.
  app.use(helmet());
  // The frontends are separate origins (three in dev; Zephyr's later).
  app.enableCors({ origin: config.get('CORS_ORIGINS', { infer: true }) });
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
}
