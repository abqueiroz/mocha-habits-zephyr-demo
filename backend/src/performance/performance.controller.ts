import { Controller, Get, Query } from '@nestjs/common';
import {
  performanceQuerySchema,
  type PerformanceQuery,
  type PerformanceView,
} from '@mocha-demo/api-types';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { UsersService } from '../users/users.service.js';
import { PerformanceService } from './performance.service.js';

@Controller('performance')
export class PerformanceController {
  constructor(
    private readonly performance: PerformanceService,
    private readonly users: UsersService,
  ) {}

  @Get()
  async get(
    @Query(new ZodValidationPipe(performanceQuerySchema)) query: PerformanceQuery,
  ): Promise<PerformanceView> {
    return this.performance.get(await this.users.current(), query.year);
  }
}
