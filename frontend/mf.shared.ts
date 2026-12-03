/**
 * What the shell and the remotes share at runtime, defined once and imported
 * by all three vite.config.ts.
 *
 * Every entry is a singleton, and each one for a reason:
 * - react, react-dom: two copies break every hook ("invalid hook call").
 * - react-router: a remote's <Link> needs the shell's router context.
 * - jotai + @mocha-demo/state: an atom is only shared if its module is. Two
 *   copies would give each remote its own theme and language, silently.
 * - @tanstack/react-query + @mocha-demo/api-client: one QueryClient, so a
 *   check-in in `goals` refreshes `performance` by key.
 * - i18next, react-i18next + @mocha-demo/i18n: one instance; a remote adds its
 *   namespace and follows the language the shell sets.
 * - @mocha/design-system: Mocha's design system. One copy, so one locale
 *   context (DesignSystemLocaleProvider in the shell) and one toaster; its
 *   stylesheet is loaded once, by the shell.
 * - @mocha-demo/ui: the app-level components over it (one copy; the shell
 *   generates their utilities, see each app's CSS for the Tailwind split).
 *
 * Workspace packages have no published version to negotiate, hence
 * `requiredVersion: false`: they always move together in this repo.
 */
const singleton = { singleton: true }
const workspace = { singleton: true, requiredVersion: false } as const

export const sharedDependencies = {
  react: singleton,
  'react-dom': singleton,
  // Remotes render inside the shell's router and use its context (<Link>).
  'react-router': singleton,
  jotai: singleton,
  '@tanstack/react-query': singleton,
  i18next: singleton,
  'react-i18next': singleton,
  // Installed under an npm alias, whose spec ("npm:@abqueiroz/...") is no
  // semver range: the version to agree on is stated here instead.
  '@mocha/design-system': { singleton: true, requiredVersion: '^0.1.4' },
  '@mocha-demo/state': workspace,
  '@mocha-demo/i18n': workspace,
  '@mocha-demo/ui': workspace,
  '@mocha-demo/api-client': workspace,
}

/** Each app's dev server forwards /api to the BFF (docker compose publishes it on :3333). */
export const apiProxy = {
  '/api': process.env.API_URL ?? 'http://localhost:3333',
}
