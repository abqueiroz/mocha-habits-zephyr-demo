import { Module } from '@nestjs/common';
import { BadgesModule } from '../badges/badges.module.js';
import { GoalsModule } from '../goals/goals.module.js';
import { ProfilesController } from './profiles.controller.js';
import { ProfilesService } from './profiles.service.js';

@Module({
  imports: [GoalsModule, BadgesModule],
  controllers: [ProfilesController],
  providers: [ProfilesService],
})
export class ProfilesModule {}
