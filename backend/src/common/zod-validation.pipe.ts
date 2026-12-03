import { BadRequestException, type PipeTransform } from '@nestjs/common';
import { msg } from '@mocha-demo/api-types';
import { z } from 'zod';

/**
 * Validates a body or query with a schema from @mocha-demo/api-types, the same
 * one the frontend forms use: `@Body(new ZodValidationPipe(schema))`.
 * Field errors come back as message keys under `errors.fieldErrors`.
 */
export class ZodValidationPipe<T extends z.ZodType> implements PipeTransform<unknown, z.output<T>> {
  constructor(private readonly schema: T) {}

  transform(value: unknown): z.output<T> {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      throw new BadRequestException({
        message: msg('validation.failed'),
        errors: z.flattenError(result.error),
      });
    }
    return result.data;
  }
}
