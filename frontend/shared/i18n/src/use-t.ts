// From Mocha Habits (frontend/src/i18n/use-t.ts), over this app's instance.
import type { TOptions } from 'i18next'
import { useTranslation } from 'react-i18next'
import { i18n } from './instance'
import type { Namespace, Resources } from './resources'

/*
 * The app's translation function, typed by us instead of by i18next's own
 * (very deep) types. Same rules, simpler to evaluate, so every TypeScript
 * version agrees: `useT('goals')` takes `'page.title'`; a key from another
 * namespace takes its prefix, as in `'common:actions.cancel'`.
 */
export type { Namespace }

type Join<P extends string, K extends string> = P extends '' ? K : `${P}.${K}`

/** Dotted paths down to a string (or list of strings) in a locale file. */
type Paths<T, P extends string = ''> = T extends string
  ? P
  : T extends readonly unknown[]
    ? P
    : { [K in keyof T & string]: Paths<T[K], Join<P, K>> }[keyof T & string]

/** `goals_one` and `goals_other` are the one key `goals`. */
type WithoutPlural<K extends string> = K extends `${infer Base}_${'zero' | 'one' | 'other'}` ? Base : K

type KeyOf<N extends Namespace> = WithoutPlural<Paths<Resources[N]>>
type ForeignKey = { [N in Namespace]: `${N}:${KeyOf<N>}` }[Namespace]

export interface T<N extends Namespace> {
  /** For values that are lists, such as weekday names. */
  <R = string[]>(key: KeyOf<N> | ForeignKey, options: TOptions & { returnObjects: true }): R
  (key: KeyOf<N> | ForeignKey, options?: TOptions): string
}

/**
 * `useT('goals')`, or `useT(['goals', 'common'])` when a component reads two
 * namespaces: unprefixed keys belong to the first one.
 */
export function useT<N extends Namespace>(ns: N | readonly [N, ...Namespace[]]): T<N> {
  const { t } = useTranslation(ns as never, { i18n })
  return t as unknown as T<N>
}

/** The same function outside React, for code that runs on its own (toasts, templates). */
export function fixedT<N extends Namespace>(ns: N): T<N> {
  return i18n.getFixedT(null, ns) as unknown as T<N>
}
