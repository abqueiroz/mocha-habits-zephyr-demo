import type { TOptions } from 'i18next'
import { i18n } from './instance'

/**
 * The API sends message keys (`goal.notFound`, `shield.limitReached?max=3`),
 * never sentences: the words live in the `errors` locale files. Anything that
 * isn't a known key gets the generic message. (Mocha's lib/api.ts.)
 */
export function translateApiMessage(message: unknown): string {
  if (typeof message !== 'string') return i18n.t('errors:generic')
  const [key = '', query] = message.split(/\?(.*)/s, 2)
  const params: TOptions = Object.fromEntries(new URLSearchParams(query ?? ''))
  return i18n.exists(`errors:${key}`) ? i18n.t(`errors:${key}`, params) : i18n.t('errors:generic')
}

/** The sentence for whatever a query or mutation threw. */
export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : i18n.t('errors:generic')
}
