import { Component, Suspense, type ComponentType, type ErrorInfo, type ReactNode } from 'react'

type BoundaryProps = { remote: string; children: ReactNode }
type BoundaryState = { error: Error | null }

/**
 * A remote is a separate deploy: it can be down, or mid-release, while the
 * shell is up. Its failure stays inside this box instead of blanking the app,
 * and "Tentar de novo" re-renders, which retries the import.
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
    return (
      <div role="alert" className="remote-state remote-state--error">
        <p>
          Não foi possível carregar <strong>{this.props.remote}</strong>.
        </p>
        <button type="button" onClick={() => this.setState({ error: null })}>
          Tentar de novo
        </button>
      </div>
    )
  }
}

export function RemotePage({ remote, page: Page }: { remote: string; page: ComponentType }) {
  return (
    <RemoteBoundary remote={remote}>
      <Suspense fallback={<div className="remote-state">Carregando…</div>}>
        <Page />
      </Suspense>
    </RemoteBoundary>
  )
}
