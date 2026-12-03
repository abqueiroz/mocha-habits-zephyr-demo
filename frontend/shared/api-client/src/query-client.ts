// From Mocha Habits (frontend/src/lib/query-client.ts).
import { showSnackbar } from '@mocha/design-system'
import { errorMessage } from '@mocha-demo/messages'
import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { ApiError } from './api'
import { clearSessionToken } from './session-token'

/** The signed-in person (here, the demo user): `GET /me`. */
export const SESSION_KEY = ['session']

/**
 * A 401 anywhere means the session is over (signed out elsewhere, expired,
 * password reset): forget the token and the session, and the app goes back
 * to the sign-in screen. (Mocha's handleUnauthorized.)
 */
const handleUnauthorized = (error: unknown) => {
  if (error instanceof ApiError && error.status === 401) {
    clearSessionToken()
    queryClient.setQueryData(SESSION_KEY, null)
    return true
  }
  return false
}

/**
 * The one QueryClient of the app. This package is a Module Federation
 * singleton, so the shell provides it and every remote reads and writes the
 * same cache, also from code outside React (a check-in that settles after its
 * page is gone, as in Mocha). A check-in in `goals` refreshes `performance`
 * by key.
 */
export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleUnauthorized }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      // A form shows its own errors; everything else needs a visible message.
      if (handleUnauthorized(error) || mutation.options.meta?.inlineErrors) return
      showSnackbar({ title: errorMessage(error), variant: 'error' })
    },
  }),
  defaultOptions: {
    queries: {
      // Data fetched less than 30 s ago is reused when another page mounts
      // it, instead of being requested again on every tab switch. Mutations
      // still refresh what they change (invalidation ignores staleTime).
      staleTime: 30_000,
      // Leaving a page keeps its data for a while, so going back shows it at
      // once while it refreshes.
      gcTime: 30 * 60_000,
      // Coming back to the app (e.g. the next morning) refreshes whatever is
      // on screen and older than staleTime.
      refetchOnWindowFocus: true,
      retry: (count, error) => count < 2 && !(error instanceof ApiError && error.status < 500),
    },
  },
})

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: { inlineErrors?: boolean }
  }
}
