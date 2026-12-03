// From Mocha Habits (frontend/src/features/auth/require-session.tsx).
import { Skeleton } from '@mocha/design-system'
import { useSession } from '@mocha-demo/api-client'
import { useT } from '@mocha-demo/messages'
import { Navigate, Outlet, useLocation } from 'react-router'
import { ErrorState } from '../page-state'

/** The app's routes need a session: without one, the sign-in page, then back here. */
export function RequireSession() {
  const { data: user, isPending, isError, refetch, isRefetching } = useSession()
  const location = useLocation()
  const t = useT('common')

  if (isPending) return <Skeleton variant="page" />
  if (isError) {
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
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />

  return <Outlet />
}
