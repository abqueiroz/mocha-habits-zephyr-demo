import type { SessionUser } from '@mocha-demo/api-types'
import { useQuery } from '@tanstack/react-query'
import { api } from './api'
import { queryClient, SESSION_KEY } from './query-client'

/*
 * Mocha's session (features/auth/session.ts), without sign-in: the demo has
 * one user (DEMO_USER_ID), and `GET /me` is that person.
 */

/** Fetched once: only this app changes the session, and every change writes the cache. */
export function useSession() {
  return useQuery({
    queryKey: SESSION_KEY,
    queryFn: ({ signal }) => api<SessionUser>('/me', { signal }),
    staleTime: Infinity,
  })
}

/** For components under the shell's session gate, where the user is always loaded. */
export function useSessionUser() {
  return useSession().data!
}

export const deviceTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone

/** Changes the display name. The e-mail is fixed, so it is never sent. */
export async function updateName(name: string) {
  const user = await api<SessionUser>('/me', { method: 'PATCH', body: { name } })
  queryClient.setQueryData(SESSION_KEY, user)
}
