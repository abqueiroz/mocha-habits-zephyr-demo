/**
 * The session token the API answers on sign-in, sent back on every request as
 * `Authorization: Bearer <token>`.
 *
 * Mocha keeps the session in an httpOnly cookie, sent by the browser. Here the
 * app (Zephyr) and the API (Render) are on different sites, where browsers
 * don't send a SameSite cookie (and Safari and Firefox block third-party
 * ones), so the app holds the token itself, in localStorage.
 */
const STORAGE_KEY = 'mocha-session-token'

export function getSessionToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function setSessionToken(token: string) {
  try {
    localStorage.setItem(STORAGE_KEY, token)
  } catch {
    // storage unavailable: the session lasts until the page closes
  }
}

export function clearSessionToken() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // nothing to clear
  }
}
