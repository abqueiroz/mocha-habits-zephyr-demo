// From Mocha Habits (backend/src/profiles/profiles.controller.ts), without
// following people.
import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import {
  profileQuerySchema,
  useShieldInputSchema,
  type ProfileQuery,
  type UseShieldInput,
} from '@mocha-demo/api-types';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../auth/auth.types.js';
import { ProfilesService } from './profiles.service.js';

@Controller('profiles')
export class ProfilesController {
  constructor(private readonly profiles: ProfilesService) {}

  @HttpCode(200)
  @Post('daily-login')
  async claimDailyLogin(@CurrentUser() user: AuthUser) {
    return this.profiles.claimDailyLogin(user);
  }

  @HttpCode(200)
  @Post('streak-shields/buy')
  async buyStreakShield(@CurrentUser() user: AuthUser) {
    return this.profiles.buyStreakShield(user);
  }

  @HttpCode(200)
  @Post('streak-shields/use')
  async useStreakShield(@CurrentUser() user: AuthUser, @Body(new ZodValidationPipe(useShieldInputSchema)) body: UseShieldInput) {
    return this.profiles.useStreakShield(user, body.date);
  }

  @Get(':publicId')
  async get(
    @CurrentUser() user: AuthUser,
    @Param('publicId') publicId: string,
    @Query(new ZodValidationPipe(profileQuerySchema)) query: ProfileQuery,
  ) {
    return this.profiles.get(user, publicId, query.year, query.view);
  }
}
