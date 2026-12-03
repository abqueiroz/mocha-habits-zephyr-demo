import { BadRequestException } from '@nestjs/common';
import { goalInputSchema } from '@mocha-demo/api-types';
import { ZodValidationPipe } from './zod-validation.pipe.js';

const pipe = new ZodValidationPipe(goalInputSchema);

describe('ZodValidationPipe', () => {
  it('returns the parsed value, with defaults and trimming applied', () => {
    expect(pipe.transform({ title: '  Run  ', period: 'weekly', target: 2, visibility: 'public' })).toEqual({
      title: 'Run',
      description: '',
      period: 'weekly',
      target: 2,
      visibility: 'public',
      endDate: null,
      objective: null,
    });
  });

  it('throws 400 with the field errors as message keys', () => {
    let error: unknown;
    try {
      pipe.transform({ title: '', period: 'yearly', target: 0, visibility: 'public' });
    } catch (caught) {
      error = caught;
    }

    expect(error).toBeInstanceOf(BadRequestException);
    const body = (error as BadRequestException).getResponse() as {
      message: string;
      errors: { fieldErrors: Record<string, string[]> };
    };
    expect(body.message).toBe('validation.failed');
    expect(body.errors.fieldErrors.title).toEqual(['validation.goalTitleRequired']);
    expect(body.errors.fieldErrors.period).toBeDefined();
    expect(body.errors.fieldErrors.target).toEqual(['validation.targetMin']);
  });
});
