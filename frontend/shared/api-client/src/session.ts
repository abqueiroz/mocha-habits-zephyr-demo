// From Mocha Habits (frontend/src/features/auth/session.ts). Signing in
// answers a token, kept by the app (see session-token.ts), instead of a cookie.
import type { AuthSession, SessionUser } from '@mocha-demo/api-types'
import { useQuery } from '@tanstack/react-query'
import { api, ApiError } from './api'
import { queryClient, SESSION_KEY } from './query-client'
import { clearSessionToken, getSessionToken, setSessionToken } from './session-token'

async function fetchSession() {
  // No token: nobody is signed in, and there is nothing to ask the API.
  if (!getSessionToken()) return null
  try {
    return await api<SessionUser>('/auth/me')
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  }
}

/**
 * Fetched once: only this app changes the session, and every change writes
 * the cache (sign-in, timezone sync, settings). A 401 anywhere signs out.
 * `null` means signed out.
 */
export function useSession() {
  return useQuery({ queryKey: SESSION_KEY, queryFn: fetchSession, staleTime: Infinity })
}

/** For components under the session guard, where a user always exists. */
export function useSessionUser() {
  return useSession().data!
}

export const deviceTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone

export interface Credentials {
  name: string
  email: string
  password: string
}

type EmailAndPassword = Omit<Credentials, 'name'>

/** Keeps the token and puts the person in the cache: the app leaves the sign-in screen. */
function enter({ user, token }: AuthSession) {
  setSessionToken(token)
  queryClient.setQueryData(SESSION_KEY, user)
}

/** Creates the account and e-mails a code. The session starts at `verifyEmail`. */
export const register = (credentials: Credentials) =>
  api<{ emailSent: boolean }>('/auth/register', {
    method: 'POST',
    body: { ...credentials, timezone: deviceTimezone() },
  })

export async function login({ email, password }: EmailAndPassword) {
  enter(
    await api<AuthSession>('/auth/login', {
      method: 'POST',
      body: { email, password, timezone: deviceTimezone() },
    }),
  )
}

/** Right password, but the address isn't confirmed yet (a live code is in the inbox). */
export const isEmailNotVerified = (error: unknown) =>
  error instanceof ApiError && error.key === 'auth.emailNotVerified'

export async function verifyEmail({ email, password, code }: EmailAndPassword & { code: string }) {
  enter(
    await api<AuthSession>('/auth/verify-email', {
      method: 'POST',
      body: { email, password, code, timezone: deviceTimezone() },
    }),
  )
}

export const resendCode = ({ email, password }: EmailAndPassword) =>
  api('/auth/verify-email/resend', { method: 'POST', body: { email, password } })

export const requestPasswordReset = (email: string) =>
  api('/auth/forgot-password', { method: 'POST', body: { email } })

/** The API ends every session; this browser forgets its token too. */
export async function resetPassword(body: { token: string; password: string }) {
  await api('/auth/reset-password', { method: 'POST', body })
  clearSessionToken()
}

/** Changes the display name. The e-mail is fixed, so it is never sent. */
export async function updateName(name: string) {
  const user = await api<SessionUser>('/auth/me', { method: 'PATCH', body: { name } })
  queryClient.setQueryData(SESSION_KEY, user)
}

/** Ends the session on the API, then forgets it here, whatever the API answered. */
export async function logout() {
  try {
    await api('/auth/logout', { method: 'POST' })
  } finally {
    clearSessionToken()
  }
}
