import { federation } from '@module-federation/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'goals',
      filename: 'remoteEntry.js',
      exposes: {
        './HomePage': './src/pages/home/page.tsx',
        './GoalsPage': './src/pages/goals/page.tsx',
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
  server: { port: 3001, strictPort: true, origin: 'http://localhost:3001' },
  preview: { port: 3001, strictPort: true },
  build: { target: 'esnext' },
})
