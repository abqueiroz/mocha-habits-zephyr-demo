// From Mocha Habits (backend/src/goals/goals.controller.ts), without the
// History endpoint. No sign-in: every request is the demo user.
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
import { UsersService } from '../users/users.service.js';
import { GoalsService } from './goals.service.js';

/** A malformed id gets the same 404 as an unknown one. */
const goalId = () =>
  new ParseUUIDPipe({ exceptionFactory: () => new NotFoundException(msg('goal.notFound')) });

@Controller('goals')
export class GoalsController {
  constructor(
    private readonly goals: GoalsService,
    private readonly users: UsersService,
  ) {}

  @Get()
  async list(@Query(new ZodValidationPipe(goalsListQuerySchema)) query: GoalsListQuery) {
    return this.goals.list(await this.users.current(), {
      includeArchived: query.includeArchived === 'true',
    });
  }

  @Post()
  async create(@Body(new ZodValidationPipe(goalInputSchema)) body: GoalInput) {
    return this.goals.create(await this.users.current(), body);
  }

  @Put(':id')
  async update(
    @Param('id', goalId()) id: string,
    @Body(new ZodValidationPipe(goalInputSchema)) body: GoalInput,
  ) {
    return this.goals.update(await this.users.current(), id, body);
  }

  @HttpCode(200)
  @Post(':id/archive')
  async archive(@Param('id', goalId()) id: string) {
    return this.goals.archive(await this.users.current(), id);
  }

  @HttpCode(200)
  @Post(':id/unarchive')
  async unarchive(@Param('id', goalId()) id: string) {
    return this.goals.unarchive(await this.users.current(), id);
  }

  @HttpCode(204)
  @Delete(':id')
  async remove(@Param('id', goalId()) id: string) {
    await this.goals.remove(await this.users.current(), id);
  }

  @HttpCode(200)
  @Post(':id/check-in')
  async checkIn(
    @Param('id', goalId()) id: string,
    @Body(new ZodValidationPipe(checkInInputSchema)) body: CheckInInput,
  ) {
    return this.goals.checkIn(await this.users.current(), id, body);
  }

  @Delete(':id/check-in')
  async undoCheckIn(
    @Param('id', goalId()) id: string,
    @Query(new ZodValidationPipe(undoCheckInQuerySchema)) query: UndoCheckInQuery,
  ) {
    return this.goals.undoCheckIn(await this.users.current(), id, query.date);
  }
}
