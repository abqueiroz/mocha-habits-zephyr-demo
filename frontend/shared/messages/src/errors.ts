import { hasMessage, translate } from './use-t'

/**
 * The API sends message keys (`goal.notFound`, `shield.limitReached?max=3`),
 * never sentences: the words live in catalog/errors.json. Anything that isn't
 * a known key gets the generic message. (Mocha's lib/api.ts.)
 */
export function translateApiMessage(message: unknown): string {
  if (typeof message !== 'string') return translate('errors:generic')
  const [key = '', query] = message.split(/\?(.*)/s, 2)
  const params = Object.fromEntries(new URLSearchParams(query ?? ''))
  return hasMessage(`errors:${key}`) ? translate(`errors:${key}`, params) : translate('errors:generic')
}

/** The sentence for whatever a query or mutation threw. */
export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : translate('errors:generic')
}
