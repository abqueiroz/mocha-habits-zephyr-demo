import { federation } from '@module-federation/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'performance',
      filename: 'remoteEntry.js',
      exposes: {
        './PerformancePage': './src/pages/performance/page.tsx',
      },
      // Must match the shell's: a share that is a singleton on one side only
      // still loads two Reacts.
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
      dts: false,
    }),
  ],
  // The shell loads this remote's modules from another origin, so its URLs
  // must be absolute.
  server: { port: 3002, strictPort: true, origin: 'http://localhost:3002' },
  preview: { port: 3002, strictPort: true },
  build: { target: 'esnext' },
})
