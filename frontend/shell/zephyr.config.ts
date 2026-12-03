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
 *
 * The tag is ZEPHYR_REMOTES_TAG, from .env.zephyr next to this file (Vite's
 * env file for the `zephyr` mode, loaded by isZephyrDeploy in mf.shared.ts).
 * Set it in the environment to override the file for one deploy, e.g. a
 * staging tag: `ZEPHYR_REMOTES_TAG=web_staging pnpm deploy:zephyr`.
 */
const tag = process.env.ZEPHYR_REMOTES_TAG?.trim()
if (!tag) {
  throw new Error('ZEPHYR_REMOTES_TAG is not set: add it to frontend/shell/.env.zephyr or the environment.')
}

export default {
  appName: 'shell',
  remoteDependencies: {
    goals: `goals@${tag}`,
    performance: `performance@${tag}`,
  },
}
