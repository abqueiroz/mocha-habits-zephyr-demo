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
import { UsersService } from '../users/users.service.js';
import { ProfilesService } from './profiles.service.js';

@Controller('profiles')
export class ProfilesController {
  constructor(
    private readonly profiles: ProfilesService,
    private readonly users: UsersService,
  ) {}

  @HttpCode(200)
  @Post('daily-login')
  async claimDailyLogin() {
    return this.profiles.claimDailyLogin(await this.users.current());
  }

  @HttpCode(200)
  @Post('streak-shields/buy')
  async buyStreakShield() {
    return this.profiles.buyStreakShield(await this.users.current());
  }

  @HttpCode(200)
  @Post('streak-shields/use')
  async useStreakShield(@Body(new ZodValidationPipe(useShieldInputSchema)) body: UseShieldInput) {
    return this.profiles.useStreakShield(await this.users.current(), body.date);
  }

  @Get(':publicId')
  async get(
    @Param('publicId') publicId: string,
    @Query(new ZodValidationPipe(profileQuerySchema)) query: ProfileQuery,
  ) {
    return this.profiles.get(await this.users.current(), publicId, query.year, query.view);
  }
}
