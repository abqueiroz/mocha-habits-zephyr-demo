import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import { envFields, type Env } from './config/env.js';
import { runMigrations } from './database/run-migrations.js';
import { seedDemoData } from './database/seed-demo.js';

const logger = new Logger('Bootstrap');

/**
 * Before any module starts: with RUN_MIGRATIONS=true the schema is brought up
 * to date, and with RUN_SEED=true the demo user gets its sample data.
 */
async function prepareDatabase() {
  const env = envFields
    .pick({ DATABASE_URL: true, DEMO_USER_ID: true, DEMO_PASSWORD: true, RUN_MIGRATIONS: true, RUN_SEED: true })
    .parse(process.env);
  const log = (message: string) => logger.log(message);
  if (env.RUN_MIGRATIONS) await runMigrations(env.DATABASE_URL, log);
  if (env.RUN_SEED) {
    await seedDemoData({
      databaseUrl: env.DATABASE_URL,
      userId: env.DEMO_USER_ID,
      password: env.DEMO_PASSWORD,
      log,
    });
  }
}

async function bootstrap() {
  await prepareDatabase();
  const app = await NestFactory.create(AppModule);
  configureApp(app);

  const port = app.get<ConfigService<Env, true>>(ConfigService).get('PORT', { infer: true });
  await app.listen(port);
  logger.log(`API listening on port ${port}`);
}

await bootstrap();
