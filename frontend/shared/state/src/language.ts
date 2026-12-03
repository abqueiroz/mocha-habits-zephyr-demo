import { atomWithStorage } from 'jotai/utils'

export const LANGUAGES = ['pt-BR', 'en-US'] as const
export type Language = (typeof LANGUAGES)[number]

/** Saved choice, else the browser's language (`en-*` -> en-US, else pt-BR). Same rule as Mocha. */
function detectLanguage(): Language {
  if (typeof navigator === 'undefined') return 'pt-BR'
  return navigator.language.toLowerCase().startsWith('en') ? 'en-US' : 'pt-BR'
}

export const languageAtom = atomWithStorage<Language>('mocha-language', detectLanguage(), undefined, {
  getOnInit: true,
})
