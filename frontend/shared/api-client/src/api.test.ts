/**
 * Integration tests for the API client: the real `api()` and its real fetch,
 * against an HTTP API simulated by nock. They check what the pages rely on:
 * JSON in and out, the API's message keys turned into sentences, and the
 * failures a person can meet (rate limit, no connection).
 */
import { afterAll, afterEach, beforeAll, describe, expect, it } from '@jest/globals'
import nock from 'nock'
import { api, ApiError } from './api'
import { clearSessionToken, setSessionToken } from './session-token'

// VITE_API_URL, set by frontend/jest/setup-env.js.
const API = 'http://api.test'

beforeAll(() => nock.disableNetConnect())
afterEach(() => {
  // A mocked request nobody made means the code called the wrong route.
  const pending = nock.pendingMocks()
  nock.cleanAll()
  expect(pending).toEqual([])
})
afterAll(() => nock.enableNetConnect())

async function apiError(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.catch((caught: unknown) => caught)
  expect(error).toBeInstanceOf(ApiError)
  return error as ApiError
}

describe('api()', () => {
  it('sends the session token as Authorization: Bearer', async () => {
    setSessionToken('abc123')
    nock(API).get('/api/goals').matchHeader('authorization', 'Bearer abc123').reply(200, [])

    await expect(api('/goals')).resolves.toEqual([])
    clearSessionToken()
  })

  it('sends no Authorization header when signed out', async () => {
    nock(API, { badheaders: ['authorization'] }).get('/api/goals').reply(200, [])

    await expect(api('/goals')).resolves.toEqual([])
  })

  it('returns the JSON body of a successful request', async () => {
    nock(API).get('/api/goals').reply(200, [{ id: 'g1', title: 'Read 10 pages' }])

    await expect(api('/goals')).resolves.toEqual([{ id: 'g1', title: 'Read 10 pages' }])
  })

  it('sends the body as JSON, with its content type', async () => {
    nock(API)
      .post('/api/goals', { title: 'Run 5 km', period: 'weekly', target: 3 })
      .matchHeader('content-type', 'application/json')
      .reply(201, { id: 'g2' })

    await expect(
      api('/goals', { method: 'POST', body: { title: 'Run 5 km', period: 'weekly', target: 3 } }),
    ).resolves.toEqual({ id: 'g2' })
  })

  it('resolves to undefined on 204 No Content', async () => {
    nock(API).delete('/api/goals/g1').reply(204)

    await expect(api('/goals/g1', { method: 'DELETE' })).resolves.toBeUndefined()
  })

  it("turns the API's message key into a sentence, with its parameters", async () => {
    nock(API)
      .post('/api/profiles/streak-shields/buy')
      .reply(409, { message: 'shield.limitReached?max=3' })

    const error = await apiError(api('/profiles/streak-shields/buy', { method: 'POST' }))

    expect(error.status).toBe(409)
    expect(error.key).toBe('shield.limitReached')
    expect(error.message).toBe('You already have the maximum of 3 shields')
  })

  it('translates field errors, for forms to show beside each field', async () => {
    nock(API)
      .post('/api/goals')
      .reply(400, {
        message: 'validation.failed',
        errors: { fieldErrors: { title: ['validation.goalTitleRequired'] } },
      })

    const error = await apiError(api('/goals', { method: 'POST', body: { title: '' } }))

    expect(error.message).toBe('Check the highlighted fields')
    expect(error.fieldErrors).toEqual({ title: ['Give the goal a name'] })
  })

  it('falls back to the generic message for a key it does not know', async () => {
    nock(API).get('/api/me').reply(500, { message: 'something.unexpected' })

    const error = await apiError(api('/me'))

    expect(error.status).toBe(500)
    expect(error.message).toBe('Something went wrong. Please try again.')
  })

  it('explains a rate limit (429) whatever the body says', async () => {
    nock(API).get('/api/me').reply(429, 'Too Many Requests')

    const error = await apiError(api('/me'))

    expect(error.status).toBe(429)
    expect(error.message).toBe('Too many attempts. Wait a minute.')
  })

  it('reports an unreachable API as status 0, "check your connection"', async () => {
    nock(API).get('/api/me').replyWithError('connect ECONNREFUSED')

    const error = await apiError(api('/me'))

    expect(error.status).toBe(0)
    expect(error.message).toBe('Check your connection and try again.')
  })
})
