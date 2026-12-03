import { federation } from '@module-federation/vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { withZephyr } from 'vite-plugin-zephyr'
import { apiProxy, apiUrlDefine, isZephyrDeploy, shared, shareStrategy } from '../mf.shared'

/*
 * Where each remote's entry lives in dev and in a plain build. One place, so a
 * remote left on an old port fails here instead of silently loading a stale
 * build. In a Zephyr build these URLs are only the fallback: Zephyr resolves
 * each remote (zephyr.config.ts) into the shell's zephyr-manifest.json, and its
 * runtime plugin swaps the entry before the first import.
 */
const remoteEntry = (name: string, port: number) =>
  process.env[`${name.toUpperCase()}_REMOTE_URL`] ?? `http://localhost:${port}/remoteEntry.js`

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: 'shell',
      remotes: {
        goals: { type: 'module', name: 'goals', entry: remoteEntry('goals', 3001) },
        performance: { type: 'module', name: 'performance', entry: remoteEntry('performance', 3002) },
      },
      shared: shared('host'),
      shareStrategy,
      // Resolves every remote through Zephyr's manifest, not only the first
      // one requested (see the file). Next to the plugin withZephyr adds.
      runtimePlugins: isZephyrDeploy(mode) ? ['./src/federation/zephyr-remote-entries.ts'] : [],
      dts: false,
    }),
    // After federation: it reads that plugin's options.
    isZephyrDeploy(mode) && withZephyr(),
  ],
  define: apiUrlDefine(mode),
  server: { port: 3000, strictPort: true, origin: 'http://localhost:3000', proxy: apiProxy },
  preview: { port: 3000, strictPort: true, proxy: apiProxy },
  build: { target: 'esnext' },
}))
