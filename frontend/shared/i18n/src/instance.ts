import { languageAtom, LANGUAGES, type Language } from '@mocha-demo/state'
import i18next from 'i18next'
import { getDefaultStore } from 'jotai'
import { initReactI18next } from 'react-i18next'
import { NAMESPACES } from './resources'
import { DEFAULT_LANGUAGE } from '../../state/src/language'

/**
 * The one i18next instance of the whole app. `i18next`, `react-i18next` and
 * this package are Module Federation singletons, so the shell and every remote
 * share it, and follow the language the shell sets.
 */
export const i18n = i18next.createInstance()


/**
 * Portuguese plural rules put 0 with 1 ("0 meta"), but people write "0 metas".
 * i18next prefers a `_zero` form when there is one, so each `_other` gets a
 * `_zero` twin here instead of in every JSON file (as in Mocha).
 */
function withZeroForms<T>(value: T): T {
  // Lists (weekday names…) are values, not groups of keys.
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value
  const result: Record<string, unknown> = {}
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    result[key] = withZeroForms(item)
    if (key.endsWith('_other')) {
      const zero = key.replace(/_other$/, '_zero')
      if (!(zero in (value as object))) result[zero] = item
    }
  }
  return result as T
}

/*
 * Both languages are bundled: together they are a few dozen kilobytes, and
 * the first paint never waits for a second request.
 */
const files = import.meta.glob<Record<string, unknown>>('./locales/*/*.json', {
  eager: true,
  import: 'default',
})

const resources: Record<string, Record<string, Record<string, unknown>>> = {}
for (const [path, words] of Object.entries(files)) {
  const [, , language, file] = path.split('/')
  if (!language || !file) continue
  const namespaces = (resources[language] ??= {})
  namespaces[file.replace('.json', '')] = language === 'pt-BR' ? withZeroForms(words) : words
}


void i18n.use(initReactI18next).init({
  // The language atom has already read localStorage (getOnInit).
  lng: getDefaultStore().get(languageAtom),
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: LANGUAGES,
  resources,
  ns: NAMESPACES,
  defaultNS: 'common',
  interpolation: { escapeValue: false },
  // Resources are bundled: nothing to wait for.
  initAsync: false,
  react: { useSuspense: false },
  returnNull: false,
})

/** The supported language in effect. */
export function currentLanguage(): Language {
  const resolved = i18n.resolvedLanguage ?? i18n.language
  return LANGUAGES.find((language) => language === resolved) ?? DEFAULT_LANGUAGE
}

/**
 * Switches the language: writes the atom, which the shell follows
 * (`useLanguageSync`). The choice is saved on the device (`mocha-language`).
 */
export function changeLanguage(language: Language) {
  getDefaultStore().set(languageAtom, language)
}
