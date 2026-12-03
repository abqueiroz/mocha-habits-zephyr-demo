import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { MailModule } from '../mail/mail.module.js';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { EmailTokensService } from './email-tokens.service.js';

@Module({
  imports: [MailModule],
  controllers: [AuthController],
  providers: [AuthService, EmailTokensService, { provide: APP_GUARD, useClass: AuthGuard }],
})
export class AuthModule {}
