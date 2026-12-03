/**
 * What the frontend's page tests share: the app's providers around a page, the
 * API simulated by nock with recorded responses, and the clock frozen at the
 * moment those responses were recorded (their dates are relative to it).
 *
 *   setupPageTests()                         // once per test file
 *   const { user } = renderPage(<GoalsPage />)
 *   expect(await screen.findByText('Read 10 pages')).toBeInTheDocument()
 *
 * fixtures.json: real responses of the API (GET /auth/me, /goals, /profiles, /badges),
 * recorded from a throwaway database filled by the seed. To record them again,
 * see README "Testes".
 */
import { afterAll, afterEach, beforeAll, beforeEach, jest } from '@jest/globals'
import { Toaster, TooltipProvider } from '@mocha/design-system'
import { queryClient, SESSION_KEY, setSessionToken } from '@mocha-demo/api-client'
import type { BadgesResponse, Goal, HomeProfile, Profile, SessionUser } from '@mocha-demo/api-types'
import { ThemeModeProvider } from '@mocha-demo/state'
import { QueryClientProvider } from '@tanstack/react-query'
import { render, type RenderResult } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import nock from 'nock'
import type { ReactNode } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router'
import recorded from './fixtures.json' with { type: 'json' }

/**
 * Tests take nock from here, never from their own package: pnpm may install
 * two copies, and each patches fetch knowing only its own mocks, so a mock
 * set through one copy goes unanswered behind the other.
 */
export { nock }

export const fixtures = recorded as unknown as {
  capturedAt: string
  me: SessionUser
  goals: Goal[]
  goalsAll: Goal[]
  homeProfile: HomeProfile
  profile: Profile
  badges: BadgesResponse
}

/** The session token page tests are signed in with. */
export const TEST_TOKEN = 'test-session-token'

/** The API's origin in tests (VITE_API_URL, set by frontend/jest/setup-env.js). */
export const API = 'http://api.test'

/**
 * Only the date is frozen; timers run for real, so React Query, user-event and
 * findBy* keep working without advancing a fake clock.
 */
export function freezeTime(at: string = fixtures.capturedAt) {
  jest.useFakeTimers({
    now: new Date(at),
    doNotFake: [
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
      'setImmediate',
      'clearImmediate',
      'queueMicrotask',
      'nextTick',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'requestIdleCallback',
      'cancelIdleCallback',
      'performance',
      'hrtime',
    ],
  })
}

/** The read routes every page uses, answered with the recorded responses, for the whole test. */
export function mockApi() {
  const id = fixtures.me.publicId
  return nock(API)
    .persist()
    .get('/api/auth/me')
    .reply(200, fixtures.me)
    .get('/api/goals')
    .query({ includeArchived: 'true' })
    .reply(200, fixtures.goalsAll)
    .get('/api/goals')
    .reply(200, fixtures.goals)
    .get(`/api/profiles/${id}`)
    .query({ view: 'home' })
    .reply(200, fixtures.homeProfile)
    // The last 12 months; a test that reads another year mocks that request.
    .get(`/api/profiles/${id}`)
    .query((query: Record<string, unknown>) => !query.year)
    .reply(200, fixtures.profile)
    .get('/api/badges')
    .reply(200, fixtures.badges)
}

/**
 * Registers the hooks a page test file needs: no real network, the frozen
 * clock, the recorded API, and a clean query cache and storage between tests.
 */
export function setupPageTests() {
  beforeAll(() => {
    nock.disableNetConnect()
    // A failed request fails at once instead of retrying with a delay.
    const defaults = queryClient.getDefaultOptions()
    queryClient.setDefaultOptions({ ...defaults, queries: { ...defaults.queries, retry: false } })
  })
  beforeEach(() => {
    freezeTime()
    mockApi()
    // Signed in: the app sends this token, and the session is fetched with it.
    setSessionToken(TEST_TOKEN)
  })
  afterEach(() => {
    jest.useRealTimers()
    nock.cleanAll()
    queryClient.clear()
    localStorage.clear()
  })
  afterAll(() => nock.enableNetConnect())
}

type RenderPageOptions = {
  /** The URL the router starts at. */
  route?: string
  /** The route pattern the page is mounted at (for pages that read params). */
  path?: string
  /** Puts the session in the cache, as the shell's SessionGate does. Default true. */
  session?: boolean
}

/** A page inside the providers the shell gives it: theme, query cache, tooltips, router, toasts. */
export function renderPage(
  page: ReactNode,
  { route = '/', path = '*', session = true }: RenderPageOptions = {},
): RenderResult & { user: ReturnType<typeof userEvent.setup> } {
  if (session) queryClient.setQueryData(SESSION_KEY, fixtures.me)
  const user = userEvent.setup()
  const result = render(
    <ThemeModeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <MemoryRouter initialEntries={[route]}>
            <Routes>
              <Route path={path} element={page} />
            </Routes>
          </MemoryRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeModeProvider>,
  )
  return { ...result, user }
}
