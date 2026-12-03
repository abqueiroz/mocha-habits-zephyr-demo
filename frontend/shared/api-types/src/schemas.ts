import { z } from 'zod'
import { msg } from './messages.js'

/*
 * Request bodies and queries, validated by the BFF (`ZodValidationPipe`).
 * Same rules as Mocha Habits (backend/src/goals/goals.schemas.ts and
 * profiles.controller.ts). The forms send what Mocha's forms send and show
 * the field errors the API answers with, as Mocha does.
 */

export const periodSchema = z.enum(['daily', 'weekly', 'monthly'])
export type Period = z.infer<typeof periodSchema>

export const visibilitySchema = z.enum(['public', 'private'])
export type Visibility = z.infer<typeof visibilitySchema>

/** A goal is checked at most once a day, which caps the target per period. */
export const MAX_TARGET: Record<Period, number> = { daily: 1, weekly: 7, monthly: 31 }

export const objectiveInputSchema = z
  .object({
    total: z.number().int().min(1, msg('validation.objectiveTotalMin')).max(1_000_000),
    pace: z.number().int().min(1, msg('validation.paceMin')).max(1_000_000),
    unit: z.string().trim().max(30).default(''),
  })
  .refine(({ pace, total }) => pace <= total, {
    path: ['pace'],
    message: msg('validation.paceAboveTotal'),
  })

export type GoalObjectiveInput = z.output<typeof objectiveInputSchema>

export const goalInputSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, msg('validation.goalTitleRequired'))
      .max(80, msg('validation.goalTitleTooLong')),
    description: z.string().trim().max(500, msg('validation.descriptionTooLong')).default(''),
    period: periodSchema,
    target: z.number().int().min(1, msg('validation.targetMin')),
    visibility: visibilitySchema,
    endDate: z.iso.date({ error: msg('validation.invalidDate') }).nullable().default(null),
    objective: objectiveInputSchema.nullable().default(null),
  })
  .superRefine(({ period, target }, context) => {
    if (target > MAX_TARGET[period]) {
      context.addIssue({
        code: 'custom',
        path: ['target'],
        message: msg('validation.maxTarget', { max: MAX_TARGET[period] }),
      })
    }
  })

export type GoalInput = z.output<typeof goalInputSchema>

/** A check-in may come with no body at all. */
export const checkInInputSchema = z.preprocess(
  (value) => value ?? {},
  z.object({
    amount: z.number().int().min(1, msg('validation.amountMin')).max(1_000_000).optional(),
    note: z.string().trim().max(280, msg('validation.noteTooLong')).optional(),
    date: z.iso.date().optional(),
  }),
)

export type CheckInInput = z.output<typeof checkInInputSchema>

export const goalsListQuerySchema = z.object({
  includeArchived: z.enum(['true', 'false']).optional(),
})

export type GoalsListQuery = z.output<typeof goalsListQuerySchema>

export const undoCheckInQuerySchema = z.object({
  date: z.iso.date().optional(),
})

export type UndoCheckInQuery = z.output<typeof undoCheckInQuerySchema>

export function isTimezone(value: string) {
  try {
    new Intl.DateTimeFormat('en-CA', { timeZone: value })
    return true
  } catch {
    return false
  }
}

/**
 * What the person edits about their account: their name (Settings) and the
 * device timezone the app keeps in sync. Both optional, so each sends only
 * its field.
 */
export const accountUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, msg('validation.nameRequired'))
    .max(60, msg('validation.nameTooLong'))
    .optional(),
  timezone: z.string().refine(isTimezone, msg('validation.invalidTimezone')).optional(),
})

export type AccountUpdateInput = z.output<typeof accountUpdateSchema>

export const profileQuerySchema = z.object({
  /** A calendar year; absent means the last 12 months up to today. */
  year: z.coerce.number().int().min(2000).max(2100).optional(),
  /** `home`: just what the Home page reads. */
  view: z.enum(['full', 'home']).default('full'),
})

export type ProfileQuery = z.output<typeof profileQuerySchema>

export const useShieldInputSchema = z.preprocess(
  (value) => value ?? {},
  z.object({ date: z.iso.date().optional() }),
)

export type UseShieldInput = z.output<typeof useShieldInputSchema>

export const selectBadgeInputSchema = z.object({
  badgeId: z.string().trim().min(1).max(64).nullable(),
})

export type SelectBadgeInput = z.output<typeof selectBadgeInputSchema>

/*
 * Sign-in and sign-up, as in Mocha Habits (backend/src/auth/auth.schemas.ts),
 * without the language field: the demo speaks English only.
 */
const email = z.email(msg('validation.invalidEmail')).transform((value) => value.toLowerCase())
const timezone = z.string().refine(isTimezone, msg('validation.invalidTimezone'))
const newPassword = z.string().min(8, msg('validation.passwordTooShort')).max(128)

export const registerSchema = z.object({
  name: z.string().trim().min(1, msg('validation.nameRequired')).max(60, msg('validation.nameTooLong')),
  email,
  password: newPassword,
  timezone,
})

const credentials = z.object({
  email: z.string().trim().toLowerCase().min(1).max(254),
  password: z.string().min(1).max(128),
})

export const loginSchema = credentials.extend({ timezone })
export const resendCodeSchema = credentials
export const verifyEmailSchema = credentials.extend({
  timezone,
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, msg('validation.invalidCode')),
})
export const forgotPasswordSchema = z.object({ email })
export const resetPasswordSchema = z.object({
  token: z.string().min(1).max(100),
  password: newPassword,
})

export type RegisterInput = z.output<typeof registerSchema>
export type LoginInput = z.output<typeof loginSchema>
export type ResendCodeInput = z.output<typeof resendCodeSchema>
export type VerifyEmailInput = z.output<typeof verifyEmailSchema>
export type ForgotPasswordInput = z.output<typeof forgotPasswordSchema>
export type ResetPasswordInput = z.output<typeof resetPasswordSchema>
