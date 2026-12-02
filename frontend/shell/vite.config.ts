import { federation } from '@module-federation/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/*
 * Where each remote's entry lives. localhost in Etapa 1; Etapa 6 hands these
 * to Zephyr, which resolves them per environment. One place, so a remote left
 * on an old port fails here instead of silently loading a stale build.
 */
const remoteEntry = (name: string, port: number) =>
  process.env[`${name.toUpperCase()}_REMOTE_URL`] ?? `http://localhost:${port}/remoteEntry.js`

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'shell',
      remotes: {
        goals: { type: 'module', name: 'goals', entry: remoteEntry('goals', 3001) },
        performance: { type: 'module', name: 'performance', entry: remoteEntry('performance', 3002) },
      },
      // Singletons: two copies of React break every hook with "invalid hook call".
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
      dts: false,
    }),
  ],
  server: { port: 3000, strictPort: true, origin: 'http://localhost:3000' },
  preview: { port: 3000, strictPort: true },
  build: { target: 'esnext' },
})
