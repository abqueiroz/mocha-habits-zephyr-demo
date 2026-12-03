/**
 * Integration test: a write goes through the API (simulated by nock) and lands
 * in the shared React Query cache, which the shell and both remotes read. No
 * refetch is needed for the new name to show everywhere.
 */
import { afterAll, afterEach, beforeAll, describe, expect, it } from '@jest/globals'
import nock from 'nock'
import { queryClient, SESSION_KEY } from './query-client'
import { updateName } from './session'

const API = 'http://api.test'
const guest = { id: 'u1', publicId: 'DZVW8ZYQLP', name: 'Guest', email: 'guest@mocha.demo' }

beforeAll(() => nock.disableNetConnect())
afterEach(() => {
  const pending = nock.pendingMocks()
  nock.cleanAll()
  expect(pending).toEqual([])
  queryClient.clear()
})
afterAll(() => nock.enableNetConnect())

describe('updateName()', () => {
  it('sends only the name and stores the returned user in the session cache', async () => {
    queryClient.setQueryData(SESSION_KEY, guest)
    nock(API)
      .patch('/api/auth/me', { name: 'Arthur' })
      .reply(200, { ...guest, name: 'Arthur' })

    await updateName('Arthur')

    expect(queryClient.getQueryData(SESSION_KEY)).toEqual({ ...guest, name: 'Arthur' })
  })

  it('leaves the cache alone when the API refuses the change', async () => {
    queryClient.setQueryData(SESSION_KEY, guest)
    nock(API)
      .patch('/api/auth/me')
      .reply(400, {
        message: 'validation.failed',
        errors: { fieldErrors: { name: ['validation.nameRequired'] } },
      })

    await expect(updateName('')).rejects.toMatchObject({
      status: 400,
      fieldErrors: { name: ['Enter your name'] },
    })
    expect(queryClient.getQueryData(SESSION_KEY)).toEqual(guest)
  })
})
