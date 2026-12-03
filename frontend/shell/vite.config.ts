import { federation } from '@module-federation/vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { apiProxy, shared, shareStrategy } from '../mf.shared'

/*
 * Where each remote's entry lives. localhost for now; Zephyr (later) resolves
 * these per environment. One place, so a remote left on an old port fails
 * here instead of silently loading a stale build.
 */
const remoteEntry = (name: string, port: number) =>
  process.env[`${name.toUpperCase()}_REMOTE_URL`] ?? `http://localhost:${port}/remoteEntry.js`

export default defineConfig({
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
      dts: false,
    }),
  ],
  server: { port: 3000, strictPort: true, origin: 'http://localhost:3000', proxy: apiProxy },
  preview: { port: 3000, strictPort: true, proxy: apiProxy },
  build: { target: 'esnext' },
})
