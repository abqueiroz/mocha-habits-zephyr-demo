// From Mocha Habits (backend/src/goals/goals.controller.ts), without the
// History endpoint. Every route acts as the signed-in person (AuthGuard).
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  checkInInputSchema,
  goalInputSchema,
  goalsListQuerySchema,
  msg,
  undoCheckInQuerySchema,
  type CheckInInput,
  type GoalInput,
  type GoalsListQuery,
  type UndoCheckInQuery,
} from '@mocha-demo/api-types';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../auth/auth.types.js';
import { GoalsService } from './goals.service.js';

/** A malformed id gets the same 404 as an unknown one. */
const goalId = () =>
  new ParseUUIDPipe({ exceptionFactory: () => new NotFoundException(msg('goal.notFound')) });

@Controller('goals')
export class GoalsController {
  constructor(private readonly goals: GoalsService) {}

  @Get()
  async list(@CurrentUser() user: AuthUser, @Query(new ZodValidationPipe(goalsListQuerySchema)) query: GoalsListQuery) {
    return this.goals.list(user, {
      includeArchived: query.includeArchived === 'true',
    });
  }

  @Post()
  async create(@CurrentUser() user: AuthUser, @Body(new ZodValidationPipe(goalInputSchema)) body: GoalInput) {
    return this.goals.create(user, body);
  }

  @Put(':id')
  async update(
    @CurrentUser() user: AuthUser,
    @Param('id', goalId()) id: string,
    @Body(new ZodValidationPipe(goalInputSchema)) body: GoalInput,
  ) {
    return this.goals.update(user, id, body);
  }

  @HttpCode(200)
  @Post(':id/archive')
  async archive(@CurrentUser() user: AuthUser, @Param('id', goalId()) id: string) {
    return this.goals.archive(user, id);
  }

  @HttpCode(200)
  @Post(':id/unarchive')
  async unarchive(@CurrentUser() user: AuthUser, @Param('id', goalId()) id: string) {
    return this.goals.unarchive(user, id);
  }

  @HttpCode(204)
  @Delete(':id')
  async remove(@CurrentUser() user: AuthUser, @Param('id', goalId()) id: string) {
    await this.goals.remove(user, id);
  }

  @HttpCode(200)
  @Post(':id/check-in')
  async checkIn(
    @CurrentUser() user: AuthUser,
    @Param('id', goalId()) id: string,
    @Body(new ZodValidationPipe(checkInInputSchema)) body: CheckInInput,
  ) {
    return this.goals.checkIn(user, id, body);
  }

  @Delete(':id/check-in')
  async undoCheckIn(
    @CurrentUser() user: AuthUser,
    @Param('id', goalId()) id: string,
    @Query(new ZodValidationPipe(undoCheckInQuerySchema)) query: UndoCheckInQuery,
  ) {
    return this.goals.undoCheckIn(user, id, query.date);
  }
}
