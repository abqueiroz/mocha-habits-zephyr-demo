import { lazy, Suspense, useMemo, useState, type ComponentType } from 'react'
import { Skeleton } from '@mocha/design-system'
import { RemoteBoundary } from './components/RemoteBoundary'

/** How a page of a remote is fetched: `() => import('goals/GoalsPage')`. */
export type RemoteLoader = () => Promise<{ default: ComponentType }>

/**
 * Renders a remote's page, fetched on first visit.
 *
 * It takes the loader, not a `lazy()` component: React keeps a lazy
 * component's failed import for good, so re-rendering it after the remote
 * comes back would fail again until a full reload. Each retry builds a new
 * lazy component (a new import) and a new boundary (no stale error).
 * Pass a loader defined once at module level, so the page isn't re-fetched on
 * every render.
 */
export function RemotePage({ remote, load }: { remote: string; load: RemoteLoader }) {
  const [attempt, setAttempt] = useState(0)
  // `attempt` is the point: a new lazy component on every retry.
  const Page = useMemo(() => lazy(load), [load, attempt])

  return (
    <RemoteBoundary key={attempt} remote={remote} onRetry={() => setAttempt((n) => n + 1)}>
      <Suspense fallback={<Skeleton variant="page" />}>
        <Page />
      </Suspense>
    </RemoteBoundary>
  )
}
