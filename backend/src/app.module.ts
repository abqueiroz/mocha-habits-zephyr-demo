import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BadgesModule } from './badges/badges.module.js';
import { envSchema } from './config/env.js';
import { DatabaseModule } from './database/database.module.js';
import { GoalsModule } from './goals/goals.module.js';
import { HealthModule } from './health/health.module.js';
import { MeModule } from './me/me.module.js';
import { ProfilesModule } from './profiles/profiles.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    // Validated at startup: a bad variable stops the API instead of a request.
    ConfigModule.forRoot({ isGlobal: true, validate: (config) => envSchema.parse(config) }),
    DatabaseModule,
    UsersModule,
    MeModule,
    GoalsModule,
    ProfilesModule,
    BadgesModule,
    HealthModule,
  ],
})
export class AppModule {}
