import { catalog, LOCALE, type Catalog, type Namespace } from './catalog'

/*
 * The app's text function over the catalog. It keeps the call shape the
 * pages already use (from Mocha, where it was i18next's):
 *
 *   t('page.title')                    a key of the component's namespace
 *   t('common:actions.cancel')         a key of another namespace
 *   t('row.days', { count: 3 })        `row.days_one` / `row.days_other`
 *   t('stats.total', { points: 12 })   fills {{points}}; {{points, number}} formats it
 *   t('weekdays.short', { returnObjects: true })   a list, as is
 *
 * A key that doesn't exist comes back as itself, so a typo shows on screen.
 */

type Join<P extends string, K extends string> = P extends '' ? K : `${P}.${K}`

/** Dotted paths down to a string (or list of strings) in a catalog file. */
type Paths<T, P extends string = ''> = T extends string
  ? P
  : T extends readonly unknown[]
    ? P
    : { [K in keyof T & string]: Paths<T[K], Join<P, K>> }[keyof T & string]

/** `goals_one` and `goals_other` are the one key `goals`. */
type WithoutPlural<K extends string> = K extends `${infer Base}_${'zero' | 'one' | 'other'}` ? Base : K

type KeyOf<N extends Namespace> = WithoutPlural<Paths<Catalog[N]>>
type ForeignKey = { [N in Namespace]: `${N}:${KeyOf<N>}` }[Namespace]
type FullKey = ForeignKey

export type Options = { count?: number; returnObjects?: boolean } & Record<string, unknown>

export interface T<N extends Namespace> {
  /** For values that are lists, such as weekday names. */
  <R = string[]>(key: KeyOf<N> | ForeignKey, options: Options & { returnObjects: true }): R
  (key: KeyOf<N> | ForeignKey, options?: Options): string
}

const plurals = new Intl.PluralRules(LOCALE)
const numbers = new Intl.NumberFormat(LOCALE)

function lookup(namespace: string, path: string): unknown {
  let value: unknown = catalog[namespace as Namespace]
  for (const part of path.split('.')) {
    if (value === null || typeof value !== 'object') return undefined
    value = (value as Record<string, unknown>)[part]
  }
  return value
}

/** `ns:path` or a bare path of the default namespace. */
function split(key: string, defaultNamespace: Namespace): [string, string] {
  const colon = key.indexOf(':')
  return colon === -1 ? [defaultNamespace, key] : [key.slice(0, colon), key.slice(colon + 1)]
}

function resolve(namespace: string, path: string, count: unknown): unknown {
  if (typeof count === 'number') {
    const plural = lookup(namespace, `${path}_${plurals.select(count)}`) ?? lookup(namespace, `${path}_other`)
    if (plural !== undefined) return plural
  }
  return lookup(namespace, path)
}

function fill(text: string, options: Options): string {
  return text.replace(/{{\s*(\w+)\s*(?:,\s*(\w+)\s*)?}}/g, (match, name: string, format?: string) => {
    const value = options[name]
    if (value === undefined) return match
    return format === 'number' && typeof value === 'number' ? numbers.format(value) : String(value)
  })
}

function translateIn(defaultNamespace: Namespace, key: string, options: Options = {}): unknown {
  const [namespace, path] = split(key, defaultNamespace)
  const value = resolve(namespace, path, options.count)
  if (typeof value === 'string') return fill(value, options)
  if (value !== undefined && options.returnObjects) return value
  return key
}

/** Whether `ns:path` names a message. */
export function hasMessage(key: FullKey | string): boolean {
  const [namespace, path] = split(key, 'common')
  return typeof lookup(namespace, path) === 'string'
}

/** A message by its full key (`'errors:generic'`), for code outside components. */
export function translate(key: FullKey, options?: Options): string
export function translate(key: string, options?: Options): string
export function translate(key: string, options?: Options): string {
  return translateIn('common', key, options) as string
}

/** The text function of a namespace, for code outside components (toasts, templates). */
export function fixedT<N extends Namespace>(namespace: N): T<N> {
  return ((key: string, options?: Options) => translateIn(namespace, key, options)) as T<N>
}

/**
 * `useT('goals')`, or `useT(['goals', 'common'])` when a component reads two
 * namespaces: unprefixed keys belong to the first one, and a key missing
 * there is looked up in the others. Not a real hook (the text never changes);
 * the name stays so the pages read as in Mocha.
 */
export function useT<N extends Namespace>(namespaces: N | readonly [N, ...Namespace[]]): T<N> {
  const list = (typeof namespaces === 'string' ? [namespaces] : namespaces) as readonly Namespace[]
  const [first] = list as readonly [N, ...Namespace[]]
  if (list.length === 1) return fixedT(first)
  return ((key: string, options?: Options) => {
    if (key.includes(':')) return translateIn(first, key, options)
    const namespace = list.find((candidate) => resolve(candidate, key, options?.count) !== undefined) ?? first
    return translateIn(namespace, key, options)
  }) as T<N>
}
