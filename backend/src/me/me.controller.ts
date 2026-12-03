import { Body, Controller, Get, Patch } from '@nestjs/common';
import { profileInputSchema, type Me, type ProfileInput } from '@mocha-demo/api-types';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { dateIn } from '../domain/dates.js';
import type { User } from '../database/schema.js';
import { UsersService } from '../users/users.service.js';

const present = (user: User): Me => ({
  name: user.name,
  timezone: user.timezone,
  today: dateIn(user.timezone),
});

@Controller('me')
export class MeController {
  constructor(private readonly users: UsersService) {}

  @Get()
  async get(): Promise<Me> {
    return present(await this.users.current());
  }

  @Patch()
  async update(@Body(new ZodValidationPipe(profileInputSchema)) body: ProfileInput): Promise<Me> {
    const user = await this.users.current();
    return present(await this.users.update(user.id, body));
  }
}
