import { federation } from '@module-federation/vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { apiProxy, shared, shareStrategy } from '../mf.shared'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: 'performance',
      filename: 'remoteEntry.js',
      exposes: {
        './PerformancePage': './src/exposes/performance-page.tsx',
      },
      shared: shared('remote'),
      shareStrategy,
      dts: false,
    }),
  ],
  // The shell loads this remote's modules from another origin, so its URLs
  // must be absolute.
  server: { port: 3002, strictPort: true, origin: 'http://localhost:3002', proxy: apiProxy },
  preview: { port: 3002, strictPort: true, proxy: apiProxy },
  build: { target: 'esnext' },
})
