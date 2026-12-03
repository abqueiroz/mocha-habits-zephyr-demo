// From Mocha Habits (backend/src/badges/badges.controller.ts).
import { Body, Controller, Get, Put } from '@nestjs/common';
import { selectBadgeInputSchema, type SelectBadgeInput } from '@mocha-demo/api-types';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { UsersService } from '../users/users.service.js';
import { BadgesService } from './badges.service.js';

@Controller('badges')
export class BadgesController {
  constructor(
    private readonly badges: BadgesService,
    private readonly users: UsersService,
  ) {}

  @Get()
  async list() {
    return this.badges.list(await this.users.current());
  }

  @Put('selected')
  async select(@Body(new ZodValidationPipe(selectBadgeInputSchema)) body: SelectBadgeInput) {
    return this.badges.select(await this.users.current(), body.badgeId);
  }
}
