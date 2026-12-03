/**
 * What this remote offers the shell: public name → the file behind it. Read by
 * vite.config.ts (the federation plugin) and by the shell's test that keeps
 * frontend/shell/src/remotes.d.ts in step with it.
 */
export const exposes = {
  './HomePage': './src/exposes/home-page.tsx',
  './GoalsPage': './src/exposes/goals-page.tsx',
} as const
