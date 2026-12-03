// From Mocha Habits (frontend/src/lib/api.ts), with the API's address configurable.
import type { ApiErrorBody } from '@mocha-demo/api-types'
import { translate, translateApiMessage } from '@mocha-demo/messages'
import { getSessionToken } from './session-token'

/**
 * Where the BFF is. Relative `/api` by default: each app's Vite dev server
 * proxies it to the API on :3333. A deploy (Zephyr, later) sets VITE_API_URL
 * to the API's absolute address, and the API allows that origin (CORS).
 */
export const API_URL: string = import.meta.env.VITE_API_URL ?? '/api'

export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string[]>
  /** The API's message key, for code that reacts to a specific error. */
  readonly key?: string

  constructor(message: string, status: number, fieldErrors: Record<string, string[]> = {}, key?: string) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
    this.key = key
  }
}

export async function api<T = void>(
  path: string,
  {
    method = 'GET',
    body,
    signal,
  }: {
    method?: string
    body?: unknown
    /** From TanStack Query's queryFn: aborts a request nobody waits for anymore. */
    signal?: AbortSignal
  } = {},
): Promise<T> {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = getSessionToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      signal,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    if (signal?.aborted) throw error
    // The API is down or unreachable: Mocha's "check your connection".
    throw new ApiError(translate('errors:offline'), 0)
  }

  if (response.ok) {
    return (response.status === 204 ? undefined : await response.json()) as T
  }

  const data = (await response.json().catch(() => ({}))) as Partial<ApiErrorBody>
  const message =
    response.status === 429 ? translate('errors:tooManyRequests') : translateApiMessage(data.message)
  const fieldErrors = Object.fromEntries(
    Object.entries(data.errors?.fieldErrors ?? {}).map(([field, messages]) => [
      field,
      (messages ?? []).map(translateApiMessage),
    ]),
  )

  const key = typeof data.message === 'string' ? data.message.split('?', 1)[0] : undefined
  throw new ApiError(message, response.status, fieldErrors, key)
}
