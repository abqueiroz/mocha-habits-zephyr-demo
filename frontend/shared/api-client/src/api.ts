import type { ApiErrorBody } from '@mocha-demo/api-types'

/**
 * Where the BFF is. Relative `/api` by default: each app's Vite dev server
 * proxies it to the API on :3333. A deploy (Zephyr, later) sets VITE_API_URL
 * to the API's absolute address, and the API allows that origin (CORS).
 */
export const API_URL: string = import.meta.env.VITE_API_URL ?? '/api'

/** An HTTP error from the API. `message` is a message key, never a sentence. */
export class ApiError extends Error {
  readonly status: number
  /** Field errors from validation, each one a message key. */
  readonly fieldErrors: Record<string, string[] | undefined>

  constructor(status: number, body: Partial<ApiErrorBody>) {
    super(typeof body.message === 'string' ? body.message : 'generic')
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = body.errors?.fieldErrors ?? {}
  }
}

export async function api<T>(
  path: string,
  { method = 'GET', body, signal }: { method?: string; body?: unknown; signal?: AbortSignal } = {},
): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      signal,
      headers: body === undefined ? undefined : { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ApiError(0, { message: 'network.unreachable' })
  }

  if (response.status === 204) return undefined as T
  const payload: unknown = await response.json().catch(() => ({}))
  if (!response.ok) throw new ApiError(response.status, payload as Partial<ApiErrorBody>)
  return payload as T
}
