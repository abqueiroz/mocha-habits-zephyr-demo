/*
 * From Mocha Habits (backend/src/auth/auth.controller.ts). Signing in answers
 * the session token in the body ({ user, token }) instead of setting a cookie:
 * the app (Zephyr) and the API (Render) are on different sites, where a
 * SameSite cookie isn't sent. The app sends it back as `Authorization: Bearer`.
 */
import { Body, Controller, Get, HttpCode, Patch, Post, Req } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  accountUpdateSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendCodeSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  type AccountUpdateInput,
  type AuthSession,
  type ForgotPasswordInput,
  type LoginInput,
  type RegisterInput,
  type ResendCodeInput,
  type ResetPasswordInput,
  type SessionUser,
  type VerifyEmailInput,
} from '@mocha-demo/api-types';
import type { Request } from 'express';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Public } from '../common/decorators/public.decorator.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { bearerToken } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import type { AuthUser } from './auth.types.js';

/** Guessing passwords or codes: 10 tries a minute per address. */
const credentialsThrottle = { default: { limit: 10, ttl: 60_000 } };

const present = ({ publicId, name, email, timezone }: AuthUser): SessionUser => ({
  publicId,
  name,
  email,
  timezone,
});

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /** Creates the account and e-mails a code; the session starts at `verify-email`. */
  @Public()
  @Throttle(credentialsThrottle)
  @Post('register')
  register(@Body(new ZodValidationPipe(registerSchema)) body: RegisterInput) {
    return this.auth.register(body);
  }

  @Public()
  @Throttle(credentialsThrottle)
  @HttpCode(200)
  @Post('verify-email')
  async verifyEmail(
    @Body(new ZodValidationPipe(verifyEmailSchema)) body: VerifyEmailInput,
  ): Promise<AuthSession> {
    const { user, token } = await this.auth.verifyEmail(body);
    return { user: present(user), token };
  }

  @Public()
  @Throttle(credentialsThrottle)
  @HttpCode(204)
  @Post('verify-email/resend')
  resendCode(@Body(new ZodValidationPipe(resendCodeSchema)) body: ResendCodeInput) {
    return this.auth.resendCode(body);
  }

  /** Answers the same, at the same speed, whether or not the account exists. */
  @Public()
  @Throttle(credentialsThrottle)
  @HttpCode(204)
  @Post('forgot-password')
  forgotPassword(@Body(new ZodValidationPipe(forgotPasswordSchema)) body: ForgotPasswordInput) {
    void this.auth.requestPasswordReset(body);
  }

  /** Every device is signed out. */
  @Public()
  @Throttle(credentialsThrottle)
  @HttpCode(204)
  @Post('reset-password')
  async resetPassword(@Body(new ZodValidationPipe(resetPasswordSchema)) body: ResetPasswordInput) {
    await this.auth.resetPassword(body);
  }

  @Public()
  @Throttle(credentialsThrottle)
  @HttpCode(200)
  @Post('login')
  async login(@Body(new ZodValidationPipe(loginSchema)) body: LoginInput): Promise<AuthSession> {
    const { user, token } = await this.auth.login(body);
    return { user: present(user), token };
  }

  @Public()
  @HttpCode(204)
  @Post('logout')
  async logout(@Req() request: Request) {
    const token = bearerToken(request);
    if (token) await this.auth.logout(token);
  }

  @Get('me')
  me(@CurrentUser() user: AuthUser): SessionUser {
    return present(user);
  }

  /** The name from the settings form, and the device timezone the app syncs. */
  @Patch('me')
  async updateMe(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(accountUpdateSchema)) body: AccountUpdateInput,
  ): Promise<SessionUser> {
    return present(await this.auth.updateAccount(user, body));
  }
}
