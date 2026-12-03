import { z } from 'zod'
import { msg } from './messages.js'

/*
 * Request bodies. The BFF validates with these (`ZodValidationPipe`) and the
 * forms validate with the same ones (`zodResolver`), so a rule is written once
 * and the error a person sees under a field is the same key the API would send.
 */

export const periodSchema = z.enum(['daily', 'weekly', 'monthly'])
export type Period = z.infer<typeof periodSchema>

export const visibilitySchema = z.enum(['public', 'private'])
export type Visibility = z.infer<typeof visibilitySchema>

/** A goal is checked at most once a day, which caps the target per period. */
export const MAX_TARGET: Record<Period, number> = { daily: 1, weekly: 7, monthly: 31 }

/** `YYYY-MM-DD`. An empty string (a cleared date field) reads as "no date". */
const optionalDate = z
  .union([z.iso.date({ error: msg('validation.invalidDate') }), z.literal('').transform(() => null)])
  .nullable()
  .default(null)

export const goalInputSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, msg('validation.goalTitleRequired'))
      .max(80, msg('validation.goalTitleTooLong')),
    description: z.string().trim().max(500, msg('validation.descriptionTooLong')).default(''),
    period: periodSchema,
    // Coerced: an <input type="number"> hands the form a string.
    target: z.coerce.number().int().min(1, msg('validation.targetMin')),
    visibility: visibilitySchema.default('private'),
    /** Defaults to the owner's today when absent. */
    startDate: optionalDate,
    endDate: optionalDate,
  })
  .superRefine(({ period, target, startDate, endDate }, context) => {
    if (target > MAX_TARGET[period]) {
      context.addIssue({
        code: 'custom',
        path: ['target'],
        message: msg('validation.maxTarget', { max: MAX_TARGET[period] }),
      })
    }
    if (startDate && endDate && endDate < startDate) {
      context.addIssue({ code: 'custom', path: ['endDate'], message: msg('validation.endBeforeStart') })
    }
  })

export type GoalInput = z.output<typeof goalInputSchema>
/** What a goal form holds before validation (strings from inputs included). */
export type GoalFormValues = z.input<typeof goalInputSchema>

export const checkInBodySchema = z.object({
  note: z.string().trim().max(280, msg('validation.noteTooLong')).optional(),
})

/** A check-in may come with no body at all. */
export const checkInInputSchema = z.preprocess((value) => value ?? {}, checkInBodySchema)

export type CheckInInput = z.output<typeof checkInInputSchema>

function isTimezone(value: string) {
  try {
    new Intl.DateTimeFormat('en-CA', { timeZone: value })
    return true
  } catch {
    return false
  }
}

export const profileInputSchema = z.object({
  name: z.string().trim().min(1, msg('validation.nameRequired')).max(60, msg('validation.nameTooLong')),
  timezone: z.string().refine(isTimezone, msg('validation.invalidTimezone')),
})

export type ProfileInput = z.output<typeof profileInputSchema>

export const goalsQuerySchema = z.object({
  status: z.enum(['active', 'archived']).default('active'),
})

export type GoalsQuery = z.output<typeof goalsQuerySchema>

export const performanceQuerySchema = z.object({
  /** A calendar year; absent means the last 12 months up to today. */
  year: z.coerce.number().int().min(2000).max(2100).optional(),
})

export type PerformanceQuery = z.output<typeof performanceQuerySchema>
