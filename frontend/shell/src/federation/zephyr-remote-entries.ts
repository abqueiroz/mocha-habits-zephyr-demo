/**
 * Module Federation runtime plugin: points every remote at the build the
 * Zephyr tag resolved for it (zephyr-manifest.json, see zephyr.config.ts).
 *
 * Why the shell has its own, next to the one vite-plugin-zephyr injects: that
 * one reads the shell's remotes on the FIRST request and keeps the answer. The
 * federation plugin registers a remote only when its first module is
 * requested, so at that moment only the remote of the landing page is known
 * (`goals`, on Home). Opening Performance later found no entry for it and fell
 * back to the build-time URL, http://localhost:3002, which the page's CSP
 * blocks. Here the lookup runs on every request, against the remotes known
 * then. The Zephyr plugin stays, and writes the same URL for the remote it
 * does know.
 *
 * Only a Zephyr build adds it (vite.config.ts). Without a manifest (or a
 * remote missing from it) the request goes on untouched, with the entry it
 * was configured with.
 */

interface ManifestDependency {
  remote_entry_url: string
}

interface Manifest {
  dependencies?: Record<string, ManifestDependency>
}

interface RemoteInfo {
  name: string
  alias?: string
  entry?: string
}

interface BeforeRequestArgs {
  id?: string
  options?: { remotes?: RemoteInfo[] }
}

const MANIFEST_FILE = 'zephyr-manifest.json'

let manifest: Promise<Manifest | undefined> | undefined

/** Fetched once; a failed fetch isn't kept, so the next request tries again. */
function loadManifest(): Promise<Manifest | undefined> {
  manifest ??= fetch(new URL(MANIFEST_FILE, globalThis.location.origin))
    .then((response) => (response.ok ? (response.json() as Promise<Manifest>) : undefined))
    .catch(() => undefined)
    .then((result) => {
      if (!result) manifest = undefined
      return result
    })
  return manifest
}

/** For tests: forgets the manifest fetched so far. */
export function resetManifestCache() {
  manifest = undefined
}

export default function zephyrRemoteEntries() {
  return {
    name: 'mocha-zephyr-remote-entries',
    async beforeRequest(args: BeforeRequestArgs) {
      // An id is `<remote name or alias>/<exposed module>`.
      const requested = args.id?.split('/')[0]
      const remote = args.options?.remotes?.find((r) => r.name === requested || r.alias === requested)
      if (!remote) return args

      const dependencies = (await loadManifest())?.dependencies
      const resolved = dependencies?.[remote.alias ?? ''] ?? dependencies?.[remote.name]
      if (resolved) remote.entry = resolved.remote_entry_url
      return args
    },
  }
}
