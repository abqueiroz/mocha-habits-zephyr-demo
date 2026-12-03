import { languageAtom } from '@mocha-demo/state'
import i18next from 'i18next'
import { getDefaultStore } from 'jotai'
import { initReactI18next } from 'react-i18next'

/**
 * The one i18next instance of the whole app. `i18next`, `react-i18next` and
 * this package are Module Federation singletons, so the shell and every remote
 * share it: a remote adds its own namespace (defineNamespace) and follows the
 * language the shell sets.
 */
export const i18n = i18next.createInstance()

void i18n.use(initReactI18next).init({
  // The language atom has already read localStorage (getOnInit).
  lng: getDefaultStore().get(languageAtom),
  fallbackLng: 'pt-BR',
  supportedLngs: ['pt-BR', 'en-US'],
  resources: {},
  interpolation: { escapeValue: false },
  // Resources are bundled and added synchronously: nothing to wait for.
  initAsync: false,
  react: { useSuspense: false },
})
