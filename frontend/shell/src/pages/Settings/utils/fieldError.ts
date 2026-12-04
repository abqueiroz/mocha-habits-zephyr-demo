import { ApiError } from '@mocha-demo/api-client'

/** The field error a mutation reported for `field`, if any. */
export const fieldError = (error: unknown, field: string) =>
  error instanceof ApiError ? error.fieldErrors[field]?.[0] : undefined
