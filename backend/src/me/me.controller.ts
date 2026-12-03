import { Body, Controller, Get, Patch } from '@nestjs/common';
import {
  accountUpdateSchema,
  type AccountUpdateInput,
  type SessionUser,
} from '@mocha-demo/api-types';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { UsersService, type CurrentUser } from '../users/users.service.js';

/** Mocha's `GET /me` and `PATCH /me` (auth.controller.ts), for the demo user. */
const present = ({ publicId, name, email, timezone }: CurrentUser): SessionUser => ({
  publicId,
  name,
  email,
  timezone,
});

@Controller('me')
export class MeController {
  constructor(private readonly users: UsersService) {}

  @Get()
  async get(): Promise<SessionUser> {
    return present(await this.users.current());
  }

  /** The name from the settings form, and the device timezone the app syncs. */
  @Patch()
  async update(
    @Body(new ZodValidationPipe(accountUpdateSchema)) body: AccountUpdateInput,
  ): Promise<SessionUser> {
    return present(await this.users.updateAccount(await this.users.current(), body));
  }
}
