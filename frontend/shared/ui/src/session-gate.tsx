// From Mocha Habits (frontend/src/features/auth/require-session.tsx). The
// demo has no sign-in, so there is no redirect: only loading and failure.
import type { ReactNode } from 'react'
import { Skeleton } from '@mocha/design-system'
import { useSession } from '@mocha-demo/api-client'
import { useT } from '@mocha-demo/messages'
import { ErrorState } from './page-state'

/** Renders its children once the session (`GET /me`) is in, so `useSessionUser()` is safe below it. */
export function SessionGate({ children }: { children: ReactNode }) {
  const { data: user, isPending, isError, refetch, isRefetching } = useSession()
  const t = useT('common')

  if (isPending) return <Skeleton variant="page" />
  if (isError || !user) {
    return (
      <div className="grid min-h-screen place-items-center p-4">
        <ErrorState
          title={t('session.connectFailed')}
          description={t('session.serverDown')}
          onRetry={refetch}
          retrying={isRefetching}
        />
      </div>
    )
  }

  return children
}
