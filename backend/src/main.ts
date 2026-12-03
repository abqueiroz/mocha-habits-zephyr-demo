import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import { envSchema, type Env } from './config/env.js';
import { runMigrations } from './database/run-migrations.js';

const logger = new Logger('Bootstrap');

/** With RUN_MIGRATIONS=true the schema is brought up to date before any module starts. */
async function migrateIfAsked() {
  const env = envSchema.pick({ DATABASE_URL: true, RUN_MIGRATIONS: true }).parse(process.env);
  if (env.RUN_MIGRATIONS) await runMigrations(env.DATABASE_URL, (message) => logger.log(message));
}

async function bootstrap() {
  await migrateIfAsked();
  const app = await NestFactory.create(AppModule);
  configureApp(app);

  const port = app.get<ConfigService<Env, true>>(ConfigService).get('PORT', { infer: true });
  await app.listen(port);
  logger.log(`API listening on port ${port}`);
}

await bootstrap();
