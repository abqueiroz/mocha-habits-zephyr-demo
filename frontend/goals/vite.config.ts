import { federation } from '@module-federation/vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { withZephyr } from 'vite-plugin-zephyr'
import { apiProxy, apiUrlDefine, isZephyrDeploy, shared, shareStrategy } from '../mf.shared'

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: 'goals',
      filename: 'remoteEntry.js',
      exposes: {
        './HomePage': './src/exposes/home-page.tsx',
        './GoalsPage': './src/exposes/goals-page.tsx',
      },
      shared: shared('remote'),
      shareStrategy,
      dts: false,
    }),
    // After federation: it reads that plugin's options.
    isZephyrDeploy(mode) && withZephyr(),
  ],
  define: apiUrlDefine(mode),
  // The shell loads this remote's modules from another origin, so its URLs
  // must be absolute.
  server: { port: 3001, strictPort: true, origin: 'http://localhost:3001', proxy: apiProxy },
  preview: { port: 3001, strictPort: true, proxy: apiProxy },
  build: { target: 'esnext' },
}))
