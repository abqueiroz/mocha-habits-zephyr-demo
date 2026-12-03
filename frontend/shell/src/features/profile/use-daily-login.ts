// From Mocha Habits (frontend/src/features/profile/use-daily-login.ts).
import { useEffect } from 'react'
import { showSnackbar } from '@mocha/design-system'
import { api, queryClient, SESSION_KEY } from '@mocha-demo/api-client'
import type { DailyLoginResult, SessionUser } from '@mocha-demo/api-types'
import { translate } from '@mocha-demo/messages'

/** Device-local day already claimed, shared across remounts. */
let claimedDay: string | null = null
let pending = false

const localDay = () => new Date().toLocaleDateString('en-CA')

const signedInId = () =>
  queryClient.getQueryData<SessionUser | null>(SESSION_KEY)?.publicId

/**
 * Also kept in localStorage, per account: iOS often closes the installed app,
 * and each relaunch would otherwise ask the server again the same day.
 */
const storageKey = () => {
  const id = signedInId()
  return id ? `mocha-daily-login:${id}` : null
}

function storedDay() {
  try {
    const key = storageKey()
    return key ? localStorage.getItem(key) : null
  } catch {
    return null
  }
}

function storeDay(day: string) {
  try {
    const key = storageKey()
    if (key) localStorage.setItem(key, day)
  } catch {
    // Private mode or blocked storage: the in-memory day still applies.
  }
}

/**
 * Claims the first-access-of-the-day bonus when the app opens and whenever it
 * comes back to the front on a new day. The server grants it once per day.
 */
export function useDailyLogin() {
  useEffect(() => {
    const claim = async () => {
      const day = localDay()
      if (pending || claimedDay === day || storedDay() === day) return
      pending = true
      try {
        const result = await api<DailyLoginResult>('/profiles/daily-login', {
          method: 'POST',
        })
        claimedDay = day
        storeDay(day)
        if (result.awarded) {
          showSnackbar({
            title: translate('profile:toast.dailyLogin', { count: result.points }),
            description: translate('profile:toast.dailyLoginDesc'),
            variant: 'success',
          })
          // The points show on the person's own profile.
          const id = signedInId()
          await queryClient.invalidateQueries({
            queryKey: id ? ['profiles', id.toUpperCase()] : ['profiles'],
          })
        }
      } catch {
        // Not worth bothering the person: the next visit tries again.
      } finally {
        pending = false
      }
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') void claim()
    }

    void claim()
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])
}
