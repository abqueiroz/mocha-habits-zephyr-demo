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
  goalsQuerySchema,
  msg,
  type CheckInInput,
  type CheckInResult,
  type GoalInput,
  type GoalView,
  type GoalsQuery,
  type HomeView,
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
  async list(@Query(new ZodValidationPipe(goalsQuerySchema)) query: GoalsQuery): Promise<GoalView[]> {
    return this.goals.list(await this.users.current(), query);
  }

  @Post()
  async create(@Body(new ZodValidationPipe(goalInputSchema)) body: GoalInput): Promise<GoalView> {
    return this.goals.create(await this.users.current(), body);
  }

  @Put(':id')
  async update(
    @Param('id', goalId()) id: string,
    @Body(new ZodValidationPipe(goalInputSchema)) body: GoalInput,
  ): Promise<GoalView> {
    return this.goals.update(await this.users.current(), id, body);
  }

  @Post(':id/archive')
  @HttpCode(200)
  async archive(@Param('id', goalId()) id: string): Promise<GoalView> {
    return this.goals.archive(await this.users.current(), id);
  }

  @Post(':id/unarchive')
  @HttpCode(200)
  async unarchive(@Param('id', goalId()) id: string): Promise<GoalView> {
    return this.goals.unarchive(await this.users.current(), id);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', goalId()) id: string): Promise<void> {
    await this.goals.remove(await this.users.current(), id);
  }

  @Post(':id/check-in')
  @HttpCode(200)
  async checkIn(
    @Param('id', goalId()) id: string,
    @Body(new ZodValidationPipe(checkInInputSchema)) body: CheckInInput,
  ): Promise<CheckInResult> {
    return this.goals.checkIn(await this.users.current(), id, body);
  }

  @Delete(':id/check-in')
  async undoCheckIn(@Param('id', goalId()) id: string): Promise<CheckInResult> {
    return this.goals.undoCheckIn(await this.users.current(), id);
  }
}

@Controller('home')
export class HomeController {
  constructor(
    private readonly goals: GoalsService,
    private readonly users: UsersService,
  ) {}

  /** Everything the Home page reads, in one request. */
  @Get()
  async get(): Promise<HomeView> {
    return this.goals.home(await this.users.current());
  }
}
