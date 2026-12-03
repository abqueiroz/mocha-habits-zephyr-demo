/*
 * Every word of the UI lives in src/locales/<language>/<namespace>.json:
 * Mocha Habits' own files, for the namespaces this demo's pages use.
 *
 * pt-BR is the reference shape; en-US must match it, so a key missing in a
 * translation fails `typecheck`. Add a namespace to NAMESPACES and both
 * folders.
 */
export const NAMESPACES = ['common', 'components', 'errors', 'home', 'goals', 'profile', 'onboarding'] as const
export type Namespace = (typeof NAMESPACES)[number]

/** The pt-BR files: the shape every language follows, and what keys are typed against. */
export type Resources = {
  common: typeof import('./locales/pt-BR/common.json')
  components: typeof import('./locales/pt-BR/components.json')
  errors: typeof import('./locales/pt-BR/errors.json')
  home: typeof import('./locales/pt-BR/home.json')
  goals: typeof import('./locales/pt-BR/goals.json')
  profile: typeof import('./locales/pt-BR/profile.json')
  onboarding: typeof import('./locales/pt-BR/onboarding.json')
}

type EnUS = {
  common: typeof import('./locales/en-US/common.json')
  components: typeof import('./locales/en-US/components.json')
  errors: typeof import('./locales/en-US/errors.json')
  home: typeof import('./locales/en-US/home.json')
  goals: typeof import('./locales/en-US/goals.json')
  profile: typeof import('./locales/en-US/profile.json')
  onboarding: typeof import('./locales/en-US/onboarding.json')
}

/** Fails to compile when en-US lacks a key (or a whole namespace) that pt-BR has. */
type AssertComplete<T extends Resources> = T
export type EnUSIsComplete = AssertComplete<EnUS>
