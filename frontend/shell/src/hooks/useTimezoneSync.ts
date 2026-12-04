// From Mocha Habits (frontend/src/features/auth/use-timezone-sync.ts), with
// the demo's `PATCH /me`.
import { useEffect } from 'react'
import {
  api,
  deviceTimezone,
  queryClient,
  SESSION_KEY,
  useSessionUser,
} from '@mocha-demo/api-client'
import type { SessionUser } from '@mocha-demo/api-types'

/** One update at a time, across remounts (React mounts effects twice in development). */
let pending: string | null = null

/**
 * Keeps the account's timezone equal to the device's. Checked when the app
 * opens and whenever it comes back to the front (an installed PWA can stay
 * open across a flight). The server only hears about it when it changed.
 */
export function useTimezoneSync() {
  const { timezone } = useSessionUser()

  useEffect(() => {
    const sync = async () => {
      const current = deviceTimezone()
      if (!current || current === timezone || pending === current) return
      pending = current
      try {
        const user = await api<SessionUser>('/auth/me', {
          method: 'PATCH',
          body: { timezone: current },
        })
        queryClient.setQueryData(SESSION_KEY, user)
        // "Today" may have moved: everything dated needs a fresh look.
        await queryClient.invalidateQueries({
          predicate: ({ queryKey }) => queryKey[0] !== SESSION_KEY[0],
        })
      } catch {
        // Not worth bothering the person: the next visit sends it again.
      } finally {
        pending = null
      }
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') void sync()
    }

    void sync()
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [timezone])
}
