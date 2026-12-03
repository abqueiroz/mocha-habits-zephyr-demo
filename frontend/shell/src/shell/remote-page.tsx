import { Skeleton } from '@mocha/design-system'
import { useT } from '@mocha-demo/messages'
import { ErrorState } from '@mocha-demo/ui'
import { Component, Suspense, type ComponentType, type ErrorInfo, type ReactNode } from 'react'

type BoundaryProps = { remote: string; children: ReactNode }
type BoundaryState = { error: Error | null }

function RemoteUnavailable({ remote, onRetry }: { remote: string; onRetry: () => void }) {
  const t = useT('common')
  return <ErrorState title={t('remote.unavailable', { name: remote })} onRetry={onRetry} />
}

/**
 * A remote is a separate deploy: it can be down, or mid-release, while the
 * shell is up. Its failure stays inside this box instead of blanking the app,
 * and retrying re-renders, which retries the import.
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
    return <RemoteUnavailable remote={this.props.remote} onRetry={() => this.setState({ error: null })} />
  }
}

export function RemotePage({ remote, page: Page }: { remote: string; page: ComponentType }) {
  return (
    <RemoteBoundary remote={remote}>
      <Suspense fallback={<Skeleton variant="page" />}>
        <Page />
      </Suspense>
    </RemoteBoundary>
  )
}
