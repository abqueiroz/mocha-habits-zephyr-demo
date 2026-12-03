/**
 * The shell's Zephyr resolver: every remote is pointed at the build Zephyr's
 * manifest names for it, including one registered after the first request
 * (Performance, opened from Home), which the Zephyr plugin's own resolver
 * missed.
 */
import { jest } from '@jest/globals'
import zephyrRemoteEntries, { resetManifestCache } from './zephyr-remote-entries'

const manifest = {
  dependencies: {
    goals: { remote_entry_url: 'https://goals.example/remoteEntry.js' },
    performance: { remote_entry_url: 'https://performance.example/remoteEntry.js' },
  },
}

// The remotes as the shell is built with them. Fresh per test: the plugin edits them.
const makeGoals = () => ({
  name: '__mfe_internal__shell__goals',
  alias: 'goals',
  entry: 'http://localhost:3001/remoteEntry.js',
})
const makePerformance = () => ({
  name: '__mfe_internal__shell__performance',
  alias: 'performance',
  entry: 'http://localhost:3002/remoteEntry.js',
})

function serve(response: () => Partial<Response>) {
  return jest.spyOn(globalThis, 'fetch').mockImplementation(async () => response() as Response)
}

beforeEach(() => resetManifestCache())

describe('zephyrRemoteEntries', () => {
  it('resolves a remote registered after the first request', async () => {
    serve(() => ({ ok: true, json: async () => manifest }))
    const plugin = zephyrRemoteEntries()
    const goals = makeGoals()
    const performance = makePerformance()

    await plugin.beforeRequest({ id: 'goals/HomePage', options: { remotes: [goals] } })
    await plugin.beforeRequest({ id: 'performance/PerformancePage', options: { remotes: [goals, performance] } })

    expect(goals.entry).toBe('https://goals.example/remoteEntry.js')
    expect(performance.entry).toBe('https://performance.example/remoteEntry.js')
  })

  it('also matches the remote by its internal name', async () => {
    serve(() => ({ ok: true, json: async () => manifest }))
    const remote = makePerformance()

    await zephyrRemoteEntries().beforeRequest({
      id: `${remote.name}/PerformancePage`,
      options: { remotes: [remote] },
    })

    expect(remote.entry).toBe('https://performance.example/remoteEntry.js')
  })

  it('fetches the manifest once', async () => {
    const fetchMock = serve(() => ({ ok: true, json: async () => manifest }))
    const plugin = zephyrRemoteEntries()

    await plugin.beforeRequest({ id: 'goals/HomePage', options: { remotes: [makeGoals()] } })
    await plugin.beforeRequest({ id: 'goals/GoalsPage', options: { remotes: [makeGoals()] } })

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('leaves the entry alone without a manifest, and asks again on the next request', async () => {
    const fetchMock = serve(() => ({ ok: false }))
    const remote = makePerformance()
    const plugin = zephyrRemoteEntries()

    await plugin.beforeRequest({ id: 'performance/PerformancePage', options: { remotes: [remote] } })
    await plugin.beforeRequest({ id: 'performance/PerformancePage', options: { remotes: [remote] } })

    expect(remote.entry).toBe('http://localhost:3002/remoteEntry.js')
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('leaves a remote the manifest does not list, and ids of no remote, alone', async () => {
    serve(() => ({ ok: true, json: async () => ({ dependencies: {} }) }))
    const remote = makePerformance()
    const plugin = zephyrRemoteEntries()

    await plugin.beforeRequest({ id: 'performance/PerformancePage', options: { remotes: [remote] } })
    await plugin.beforeRequest({ id: 'react', options: { remotes: [remote] } })

    expect(remote.entry).toBe('http://localhost:3002/remoteEntry.js')
  })
})
