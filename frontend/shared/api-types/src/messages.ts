/**
 * The API writes no sentences: the UI owns every word, in every language.
 *
 * Errors carry a key from this list as their message (Zod field errors too),
 * built with `msg()`. The frontend translates it from the `errors` locale
 * files (@mocha-demo/messages) and falls back to a generic message for anything
 * it doesn't know. Add a key here and to both `errors.json` files together.
 * Same keys as Mocha Habits (backend/src/common/i18n/messages.ts), for the
 * routes this demo has, plus a few validation messages of its own.
 */
export const MESSAGE_KEYS = [
  'validation.failed',
  'validation.invalidTimezone',
  'validation.nameRequired',
  'validation.nameTooLong',
  'validation.goalTitleRequired',
  'validation.goalTitleTooLong',
  'validation.descriptionTooLong',
  'validation.paceAboveTotal',
  'validation.amountMin',
  'validation.noteTooLong',
  'validation.maxTarget',
  'validation.targetMin',
  'validation.objectiveTotalMin',
  'validation.paceMin',
  'validation.invalidDate',
  'validation.invalidEmail',
  'validation.passwordTooShort',
  'validation.invalidCode',
  'auth.emailTaken',
  'auth.invalidCredentials',
  'auth.emailNotVerified',
  'auth.emailSendFailed',
  'auth.codeRejected',
  'auth.resetLinkInvalid',
  'person.notFound',
  'goal.notFound',
  'goal.notActiveOnDate',
  'goal.checkInWindow',
  'goal.undoWindow',
  'goal.endBeforeStart',
  'shield.limitReached',
  'shield.insufficientPoints',
  'shield.window',
  'shield.none',
  'shield.dateAlreadyProtected',
  'badge.unknown',
  'badge.locked',
  'server.unexpected',
] as const

export type MessageKey = (typeof MESSAGE_KEYS)[number]

export type MessageParams = Record<string, string | number>

/** A message key, with its parameters as a query string: `shield.limitReached?max=3`. */
export function msg(key: MessageKey, params?: MessageParams): string {
  if (!params) return key
  // Read back with URLSearchParams; built by hand because this package
  // targets plain ES (no DOM or Node types).
  const query = Object.entries(params)
    .map(([name, value]) => `${encodeURIComponent(name)}=${encodeURIComponent(String(value))}`)
    .join('&')
  return `${key}?${query}`
}

/** The body of every error the API sends. */
export interface ApiErrorBody {
  /** Absent on validation errors; the HTTP status says it too. */
  statusCode?: number
  /** A message key (see MESSAGE_KEYS), never a sentence. */
  message: string
  /** Field errors from validation, each one a message key. */
  errors?: { formErrors: string[]; fieldErrors: Record<string, string[] | undefined> }
}
