import { Skeleton } from '@mocha/design-system'
import { useT } from '@mocha-demo/messages'
import { ErrorState } from '@mocha-demo/ui'
import {
  Component,
  lazy,
  Suspense,
  useMemo,
  useState,
  type ComponentType,
  type ErrorInfo,
  type ReactNode,
} from 'react'

/** How a page of a remote is fetched: `() => import('goals/GoalsPage')`. */
export type RemoteLoader = () => Promise<{ default: ComponentType }>

type BoundaryProps = { remote: string; onRetry: () => void; children: ReactNode }
type BoundaryState = { error: Error | null }

function RemoteUnavailable({ remote, onRetry }: { remote: string; onRetry: () => void }) {
  const t = useT('common')
  return <ErrorState title={t('remote.unavailable', { name: remote })} onRetry={onRetry} />
}

/**
 * A remote is a separate deploy: it can be down, or mid-release, while the
 * shell is up. Its failure stays inside this box instead of blanking the app.
 *
 * A class because React still has no hook for error boundaries.
 */
class RemoteBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[remote:${this.props.remote}]`, error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return <RemoteUnavailable remote={this.props.remote} onRetry={this.props.onRetry} />
  }
}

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
