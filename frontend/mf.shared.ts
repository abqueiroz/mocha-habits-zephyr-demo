/**
 * What the shell and the remotes share at runtime, defined once and imported
 * by all three vite.config.ts.
 *
 * Every entry is a singleton, and each one for a reason:
 * - react, react-dom: two copies break every hook ("invalid hook call").
 * - react-router: a remote's <Link> needs the shell's router context.
 * - @mocha-demo/state: the theme context (and the onboarding store). The
 *   remotes' pages render under the shell's ThemeModeProvider, and a context
 *   only reaches them if its module is the same object.
 * - @tanstack/react-query + @mocha-demo/api-client: one QueryClient, so a
 *   check-in in `goals` refreshes `performance` by key.
 * - @mocha-demo/messages: the English text catalog. Stateless, shared only
 *   so it is downloaded once.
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
import { existsSync, readFileSync } from 'node:fs'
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
  '@tanstack/react-query': singleton,
  // The alias's spec ("npm:@abqueiroz/design-system@^x") is no version the
  // runtime can compare, so the shared copy states the installed one.
  '@mocha/design-system': { ...workspace, version: designSystemVersion() },
  '@mocha-demo/state': workspace,
  '@mocha-demo/messages': workspace,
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
 *
 * A remote also makes every share `eager`, for its standalone page (its own
 * index.html, which Zephyr serves at the remote's URL). There the remote is
 * the host, and without `eager` each non-React share is bound asynchronously:
 * shared modules that called one at their top level (Jotai's `atom()`,
 * `i18next.use()`, both since removed) ran first, "Tn is not a function", a
 * blank page. Eager keeps any such call safe. It only bundles the remote's fallback
 * copies into its entry; inside the shell, which loads first, `loaded-first`
 * still hands every remote the shell's copy (one React, one QueryClient...).
 */
export function shared(role: 'host' | 'remote') {
  if (role === 'host') return sharedDependencies
  const remote: Record<string, object> = {
    ...sharedDependencies,
    '@mocha/design-system': {
      ...sharedDependencies['@mocha/design-system'],
      import: join(process.cwd(), 'node_modules/@mocha/design-system/dist/index.js'),
    },
  }
  return Object.fromEntries(Object.entries(remote).map(([name, config]) => [name, { ...config, eager: true }]))
}

/**
 * The shell always loads first and is the one meant to provide every shared
 * library, so the first copy loaded wins (`loaded-first`). With the default
 * `version-first`, a production host defers each non-React singleton to a
 * binding filled in only after negotiating with the remotes, and shared
 * modules that called one at their top level (Jotai's `atom()`, since
 * removed) ran before it was set: "rr is not a function", a blank page.
 */
export const shareStrategy = 'loaded-first' as const

/** Each app's dev server forwards /api to the BFF (docker compose publishes it on :3333). */
export const apiProxy = {
  '/api': process.env.API_URL ?? 'http://localhost:3333',
}

/**
 * `vite build --mode zephyr` (each app's `deploy` script) is the build that
 * publishes to Zephyr Cloud. A plain `vite build` adds no Zephyr plugin, so
 * local builds and CI need no Zephyr login and never deploy.
 */
export const ZEPHYR_MODE = 'zephyr'

/**
 * Whether this build deploys. If so, a Zephyr failure (no login, a remote not
 * found) fails the build: by default the plugin only logs it outside CI, and
 * `pnpm deploy:zephyr` would finish green without having published anything,
 * the shell built against remotes that never went up.
 */
export function isZephyrDeploy(mode: string): boolean {
  if (mode !== ZEPHYR_MODE) return false
  process.env.ZE_FAIL_BUILD ??= 'true'
  // The app's deploy settings (.env.zephyr, Vite's file for this mode, e.g. the
  // shell's ZEPHYR_REMOTES_TAG) into process.env, where zephyr.config.ts reads
  // them when the plugin loads it. Node's loader leaves a variable already in
  // the environment as it is, so the environment can override the file.
  const envFile = join(process.cwd(), `.env.${ZEPHYR_MODE}`)
  if (existsSync(envFile)) process.loadEnvFile(envFile)
  return true
}

/**
 * Where a deployed build calls the API. Zephyr serves each app from its own
 * origin, which has no dev proxy, so the relative `/api` would 404 there.
 * The default is the API on Render (render.yaml), which allows Zephyr's
 * origins (CORS_ORIGINS). It has to be HTTPS: Zephyr's edge sends
 * `connect-src 'self' https: wss:`, so http://localhost is blocked. If Render
 * gives the service another address, set VITE_API_URL on `pnpm deploy:zephyr`.
 * Every app sets it: the shell provides @mocha-demo/api-client, and a remote's
 * own copy is its fallback.
 */
export const DEPLOYED_API_URL = 'https://mocha-demo-api.onrender.com/api'

export function apiUrlDefine(mode: string): Record<string, string> {
  if (mode !== ZEPHYR_MODE) return {}
  const url = process.env.VITE_API_URL ?? DEPLOYED_API_URL
  return { 'import.meta.env.VITE_API_URL': JSON.stringify(url) }
}

