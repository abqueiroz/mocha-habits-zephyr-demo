import { Module } from '@nestjs/common';
import { GoalsController, HomeController } from './goals.controller.js';
import { GoalsService } from './goals.service.js';

@Module({
  controllers: [GoalsController, HomeController],
  providers: [GoalsService],
  exports: [GoalsService],
})
export class GoalsModule {}
