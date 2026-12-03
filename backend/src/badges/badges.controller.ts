// From Mocha Habits (backend/src/badges/badges.controller.ts).
import { Body, Controller, Get, Put } from '@nestjs/common';
import { selectBadgeInputSchema, type SelectBadgeInput } from '@mocha-demo/api-types';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../auth/auth.types.js';
import { BadgesService } from './badges.service.js';

@Controller('badges')
export class BadgesController {
  constructor(private readonly badges: BadgesService) {}

  @Get()
  async list(@CurrentUser() user: AuthUser) {
    return this.badges.list(user);
  }

  @Put('selected')
  async select(@CurrentUser() user: AuthUser, @Body(new ZodValidationPipe(selectBadgeInputSchema)) body: SelectBadgeInput) {
    return this.badges.select(user, body.badgeId);
  }
}
