/**
 * Read by vite-plugin-zephyr on `pnpm deploy:zephyr`. Org and project come from the
 * git remote; the app name would come from package.json, where the scope turns
 * "@mocha-demo/shell" into "-mocha-demo-shell", hence a plain one.
 *
 * remoteDependencies: which build of each remote this shell loads, keyed by
 * the remote's name in vite.config.ts. `@latest` is a Zephyr tag (create it in
 * the dashboard): moving the tag to another version, or back for a rollback,
 * changes what the deployed shell loads without rebuilding it.
 */
export default {
  appName: 'shell',
  remoteDependencies: {
    goals: 'goals@latest',
    performance: 'performance@latest',
  },
}
