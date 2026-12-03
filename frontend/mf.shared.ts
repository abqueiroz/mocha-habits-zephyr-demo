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
 * - @mocha/design-system: Mocha's design system, installed exactly as Mocha
 *   does (npm alias of @abqueiroz/design-system). One copy, so one locale
 *   context and one `sonner` store: a snackbar raised in a remote reaches the
 *   Toaster the shell mounts. Its stylesheet is loaded once, by the shell.
 * - @mocha-demo/ui: the app-level components over it (one copy; the shell's
 *   Tailwind scans them, see frontend/shell/src/styles/app.css).
 *
 * Workspace packages have no published version to negotiate, hence
 * `requiredVersion: false`: they always move together in this repo.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** The installed design system's version (each app's own node_modules; one lockfile, one version). */
function designSystemVersion(): string {
  const file = join(process.cwd(), 'node_modules/@mocha/design-system/package.json')
  return (JSON.parse(readFileSync(file, 'utf8')) as { version: string }).version
}

const singleton = { singleton: true }
const workspace = { singleton: true, requiredVersion: false } as const

const sharedDependencies = {
  react: singleton,
  'react-dom': singleton,
  // Remotes render inside the shell's router and use its context (<Link>).
  'react-router': singleton,
  jotai: singleton,
  '@tanstack/react-query': singleton,
  i18next: singleton,
  'react-i18next': singleton,
  // The alias's spec ("npm:@abqueiroz/design-system@^x") is no version the
  // runtime can compare, so the shared copy states the installed one.
  '@mocha/design-system': { ...workspace, version: designSystemVersion() },
  '@mocha-demo/state': workspace,
  '@mocha-demo/i18n': workspace,
  '@mocha-demo/ui': workspace,
  '@mocha-demo/api-client': workspace,
}

/**
 * The shared map for one app.
 *
 * A remote names the design system's entry FILE as its fallback `import`.
 * Through the npm alias (`@mocha/design-system` is `@abqueiroz/design-system`)
 * the federation plugin cannot read the package's exports by name, and it
 * then re-exports the remote's OWN copy instead of negotiating the shell's:
 * a second design system, whose `showSnackbar` fed a `sonner` store no
 * Toaster listened to and whose components ignored the shell's locale. With
 * the file, it reads the exports and the remote takes the shell's copy. The
 * shell keeps the default: it is the one that provides it.
 */
export function shared(role: 'host' | 'remote') {
  if (role === 'host') return sharedDependencies
  return {
    ...sharedDependencies,
    '@mocha/design-system': {
      ...sharedDependencies['@mocha/design-system'],
      import: join(process.cwd(), 'node_modules/@mocha/design-system/dist/index.js'),
    },
  }
}

/**
 * The shell always loads first and is the one meant to provide every shared
 * library, so the first copy loaded wins (`loaded-first`). With the default
 * `version-first`, a production host defers each non-React singleton to a
 * binding filled in only after negotiating with the remotes, and shared
 * modules that call one at their top level (`atom()` in @mocha-demo/state)
 * ran before it was set: "rr is not a function", a blank page.
 */
export const shareStrategy = 'loaded-first' as const

/** Each app's dev server forwards /api to the BFF (docker compose publishes it on :3333). */
export const apiProxy = {
  '/api': process.env.API_URL ?? 'http://localhost:3333',
}

