import { useTranslation } from 'react-i18next'
import { i18n } from './instance'

type PluralSuffix = 'zero' | 'one' | 'two' | 'few' | 'many' | 'other'
type StripPlural<K extends string> = K extends `${infer Base}_${PluralSuffix}` ? Base : K

/** Every leaf key of a translation object as a dotted path, plural suffixes folded. */
export type TranslationKey<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? `${Prefix}${StripPlural<K>}`
    : TranslationKey<T[K], `${Prefix}${K}.`>
}[keyof T & string]

/** The shape of the reference (pt-BR) translation, with any strings: what en-US must match. */
export type TranslationShape<T> = { [K in keyof T]: T[K] extends string ? string : TranslationShape<T[K]> }

/** i18next's own `t`, untyped: the keys are checked by TranslationKey instead. */
const translate = i18n.t.bind(i18n) as unknown as (key: string, options?: Record<string, unknown>) => string

export type TFunction<T> = (key: TranslationKey<T>, options?: Record<string, unknown>) => string

/**
 * Registers a namespace in both languages and returns its typed `t`.
 *
 * pt-BR is the reference; en-US is typed against it, so a key missing from a
 * translation fails `typecheck` (Mocha's rule, without a resources file per app).
 */
export function defineNamespace<const T extends object>(namespace: string, ptBR: T, enUS: TranslationShape<T>) {
  i18n.addResourceBundle('pt-BR', namespace, ptBR, true, true)
  i18n.addResourceBundle('en-US', namespace, enUS, true, true)

  return {
    namespace,
    /** In components: re-renders when the language changes. */
    useT(): TFunction<T> {
      const { t } = useTranslation(namespace, { i18n })
      return t as unknown as TFunction<T>
    },
    /** Outside React (event handlers, query callbacks): the current language. */
    t: ((key, options) => translate(key, { ns: namespace, ...options })) as TFunction<T>,
  }
}
