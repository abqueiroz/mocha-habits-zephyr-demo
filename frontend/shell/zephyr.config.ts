/**
 * Read by vite-plugin-zephyr on `pnpm deploy:zephyr`. Org and project come from the
 * git remote; the app name would come from package.json, where the scope turns
 * "@mocha-demo/shell" into "-mocha-demo-shell", hence a plain one.
 *
 * remoteDependencies: which build of each remote this shell loads, keyed by
 * the remote's name in vite.config.ts, as `app@tag`. The tag is the one set up
 * in the Zephyr dashboard for both remotes. Moving it to another version, or
 * back for a rollback, changes what the deployed shell loads without
 * rebuilding it.
 */
const REMOTES_TAG = 'web_latest_mochancodes'

export default {
  appName: 'shell',
  remoteDependencies: {
    goals: `goals@${REMOTES_TAG}`,
    performance: `performance@${REMOTES_TAG}`,
  },
}
