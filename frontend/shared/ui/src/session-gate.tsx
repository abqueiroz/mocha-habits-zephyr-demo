// For a remote's standalone page (its own index.html, no shell): Mocha's
// RequireSession, but showing the sign-in page in place, since the remote has
// no /login route of its own. The shell uses RequireSession.
import type { ReactNode } from 'react'
import { Skeleton } from '@mocha/design-system'
import { useSession } from '@mocha-demo/api-client'
import { useT } from '@mocha-demo/messages'
import { AuthPage } from './auth/auth-page'
import { ErrorState } from './page-state'

/** Renders its children once someone is signed in, so `useSessionUser()` is safe below it. */
export function SessionGate({ children }: { children: ReactNode }) {
  const { data: user, isPending, isError, refetch, isRefetching } = useSession()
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

  if (!user) return <AuthPage />

  return children
}
