/**
 * The API writes no sentences: the UI owns every word, in every language.
 *
 * Errors carry a key from this list as their message (Zod field errors too),
 * built with `msg()`. Each frontend translates it from its `errors` namespace
 * and falls back to a generic message for anything it doesn't know. Add a key
 * here and to both languages of the `errors` translations together.
 */
export const MESSAGE_KEYS = [
  'validation.failed',
  'validation.nameRequired',
  'validation.nameTooLong',
  'validation.invalidTimezone',
  'validation.goalTitleRequired',
  'validation.goalTitleTooLong',
  'validation.descriptionTooLong',
  'validation.targetMin',
  'validation.maxTarget',
  'validation.invalidDate',
  'validation.endBeforeStart',
  'validation.noteTooLong',
  'goal.notFound',
  'goal.notActiveToday',
  'goal.archived',
  'server.unexpected',
] as const

export type MessageKey = (typeof MESSAGE_KEYS)[number]

export type MessageParams = Record<string, string | number>

/** A message key, with its parameters as a query string: `validation.maxTarget?max=7`. */
export function msg(key: MessageKey, params?: MessageParams): string {
  if (!params) return key
  const query = Object.entries(params)
    .map(([name, value]) => `${encodeURIComponent(name)}=${encodeURIComponent(String(value))}`)
    .join('&')
  return `${key}?${query}`
}

/** The inverse of `msg()`, for the frontend: the key and its parameters. */
export function parseMessage(message: string): { key: string; params: Record<string, string> } {
  const [key = '', query = ''] = message.split('?', 2)
  const params = query
    .split('&')
    .filter(Boolean)
    .map((pair) => pair.split('=', 2).map(decodeURIComponent) as [string, string])
  return { key, params: Object.fromEntries(params) }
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
