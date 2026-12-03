import { atomWithStorage } from 'jotai/utils'

export const LANGUAGES = ['pt-BR', 'en-US'] as const
export type Language = (typeof LANGUAGES)[number]

export const DEFAULT_LANGUAGE = 'en-US'

/**
 * Saved choice, else English. (Mocha follows the browser, pt-BR unless it is
 * `en-*`; this demo starts in English for everyone.)
 */
export const languageAtom = atomWithStorage<Language>('mocha-language', DEFAULT_LANGUAGE, undefined, {
  getOnInit: true,
})
