/**
 * The API hooks over React Query, with the API simulated by nock and the
 * recorded responses: what each hook fetches, and what each mutation writes
 * back into the cache the shell and both remotes share.
 */
import { API, fixtures, setupPageTests, nock } from '@mocha-demo/testing'
import { QueryClientProvider, useMutation } from '@tanstack/react-query'
import { act, renderHook, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { Toaster } from '@mocha/design-system'
import { useBuyStreakShield, useHomeProfile, useProfile, useUseStreakShield } from './profile-api'
import { queryClient } from './query-client'
import { useSession, useSessionUser } from './session'
import { ApiError } from './api'
import { getSessionToken } from './session-token'

setupPageTests()

const id = fixtures.me.publicId
const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    {children}
    <Toaster />
  </QueryClientProvider>
)

describe('reading', () => {
  it('useSession() fetches GET /me once', async () => {
    const { result } = renderHook(() => useSession(), { wrapper })

    await waitFor(() => expect(result.current.data).toEqual(fixtures.me))
  })

  it('useSessionUser() reads the cached session', () => {
    queryClient.setQueryData(['session'], fixtures.me)
    const { result } = renderHook(() => useSessionUser(), { wrapper })

    expect(result.current.name).toBe('Guest')
  })

  it('useHomeProfile() asks for the lighter Home view', async () => {
    const { result } = renderHook(() => useHomeProfile(id), { wrapper })

    await waitFor(() => expect(result.current.data?.stats).toEqual(fixtures.homeProfile.stats))
    expect(queryClient.getQueryData(['profiles', id, 'home'])).toBeDefined()
  })

  it('useProfile() fetches a year when asked', async () => {
    nock(API).get(`/api/profiles/${id}`).query({ year: '2025' }).reply(200, { ...fixtures.profile, year: 2025 })
    const { result } = renderHook(() => useProfile(id, 2025), { wrapper })

    await waitFor(() => expect(result.current.data?.year).toBe(2025))
  })
})

describe('streak shields', () => {
  it('buying stores the returned profile under both keys and confirms it', async () => {
    const bought = {
      ...fixtures.profile,
      streakShields: { ...fixtures.profile.streakShields!, available: 2 },
    }
    nock(API).post('/api/profiles/streak-shields/buy').reply(200, bought)
    const { result } = renderHook(() => useBuyStreakShield(), { wrapper })

    await act(() => result.current.mutateAsync())

    expect(queryClient.getQueryData<typeof bought>(['profiles', id, undefined])?.streakShields?.available).toBe(2)
    expect(
      queryClient.getQueryData<typeof bought>(['profiles', id, 'home'])?.streakShields?.available,
    ).toBe(2)
    expect(await screen.findByText('Streak shield acquired!')).toBeInTheDocument()
  })

  it('using one sends the date and confirms it', async () => {
    nock(API).post('/api/profiles/streak-shields/use', { date: '2026-12-02' }).reply(200, fixtures.profile)
    const { result } = renderHook(() => useUseStreakShield(), { wrapper })

    await act(() => result.current.mutateAsync('2026-12-02'))

    expect(await screen.findByText('Shield activated!')).toBeInTheDocument()
  })
})

describe('a 401', () => {
  it('signs the person out: no token, no session', async () => {
    queryClient.setQueryData(['session'], fixtures.me)
    nock(API).get(`/api/profiles/${id}`).query({ year: '2001' }).reply(401, {})
    renderHook(() => useProfile(id, 2001), { wrapper })

    await waitFor(() => expect(queryClient.getQueryData(['session'])).toBeNull())
    expect(getSessionToken()).toBeNull()
  })
})

describe('failed mutations', () => {
  it('show the API message in a snackbar', async () => {
    nock(API).post('/api/profiles/streak-shields/buy').reply(400, { message: 'shield.limitReached?max=3' })
    const { result } = renderHook(() => useBuyStreakShield(), { wrapper })

    await act(() => result.current.mutateAsync().catch(() => {}))

    expect(await screen.findByText('You already have the maximum of 3 shields')).toBeInTheDocument()
  })

  it('stay quiet when the form shows its own errors (meta.inlineErrors)', async () => {
    const { result } = renderHook(
      () =>
        useMutation({
          mutationFn: () => Promise.reject(new ApiError('Inline only', 400)),
          meta: { inlineErrors: true },
        }),
      { wrapper },
    )

    await act(() => result.current.mutateAsync().catch(() => {}))

    expect(screen.queryByText('Inline only')).not.toBeInTheDocument()
  })
})
