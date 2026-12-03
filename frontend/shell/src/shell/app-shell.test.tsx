/**
 * The shell's layout around the pages: navigation, account actions, theme, the
 * daily login bonus and the device timezone sync it runs on every visit.
 */
import { API, fixtures, nock, renderPage, setupPageTests, TEST_TOKEN } from '@mocha-demo/testing'
import { screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { AppShell } from './app-shell'

setupPageTests()

const seenTour = () => localStorage.setItem(`mocha:onboarding-seen:${fixtures.me.publicId}`, '1')

function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<p>Home page</p>} />
        <Route path="/goals" element={<p>Goals page</p>} />
        <Route path="/settings" element={<p>Settings page</p>} />
      </Route>
      <Route path="/login" element={<p>Sign-in page</p>} />
    </Routes>
  )
}

describe('<AppShell>', () => {
  // First: the bonus is claimed once per day, then remembered for the session.
  it('claims the daily login bonus once and celebrates it', async () => {
    seenTour()
    const claim = nock(API).post('/api/profiles/daily-login').reply(200, { date: '2026-12-03', awarded: true, points: 5 })
    renderPage(<App />)

    expect(await screen.findByText('+5 points for your first visit today!')).toBeInTheDocument()
    expect(claim.isDone()).toBe(true)
    expect(localStorage.getItem(`mocha-daily-login:${fixtures.me.publicId}`)).toBe(
      new Date().toLocaleDateString('en-CA'),
    )
  })

  it('shows the navigation and the signed-in person, around the page', async () => {
    seenTour()
    renderPage(<App />)

    expect(await screen.findByText('Home page')).toBeInTheDocument()
    for (const name of ['Home', 'Goals', 'Performance']) {
      expect(screen.getAllByRole('link', { name }).length).toBeGreaterThan(0)
    }
    expect(screen.getAllByText(fixtures.me.name).length).toBeGreaterThan(0)
  })

  it('navigates between pages', async () => {
    seenTour()
    const { user } = renderPage(<App />)

    await user.click((await screen.findAllByRole('link', { name: 'Goals' }))[0])

    expect(await screen.findByText('Goals page')).toBeInTheDocument()
  })

  it('opens Settings from the sidebar', async () => {
    seenTour()
    const { user } = renderPage(<App />)

    await user.click(await screen.findByRole('button', { name: 'Settings' }))

    expect(await screen.findByText('Settings page')).toBeInTheDocument()
  })

  it('switches between the light and dark themes', async () => {
    seenTour()
    const { user } = renderPage(<App />)

    await user.click(await screen.findByRole('button', { name: 'Use dark theme' }))
    expect(document.documentElement).toHaveClass('dark')

    await user.click(screen.getByRole('button', { name: 'Use light theme' }))
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('signs out: ends the session and goes to the sign-in page', async () => {
    seenTour()
    const signOut = nock(API).post('/api/auth/logout').matchHeader('authorization', `Bearer ${TEST_TOKEN}`).reply(204)
    const { user } = renderPage(<App />)

    await user.click(await screen.findByRole('button', { name: 'Sign out' }))

    expect(await screen.findByText('Sign-in page')).toBeInTheDocument()
    expect(signOut.isDone()).toBe(true)
    expect(localStorage.getItem('mocha-session-token')).toBeNull()
  })

  it('reopens the feature tour', async () => {
    seenTour()
    const { user } = renderPage(<App />)

    await user.click(await screen.findByRole('button', { name: 'Open the feature tour' }))

    expect(await screen.findByRole('heading', { name: 'Your garden of daily consistency' })).toBeInTheDocument()
  })

  it("sends the device's timezone when the account has another one", async () => {
    seenTour()
    const sync = nock(API)
      .patch('/api/auth/me', { timezone: 'America/Sao_Paulo' })
      .reply(200, { ...fixtures.me, timezone: 'America/Sao_Paulo' })
    const { queryClient } = await import('@mocha-demo/api-client')
    queryClient.setQueryData(['session'], { ...fixtures.me, timezone: 'Europe/Lisbon' })
    renderPage(<App />, { session: false })

    await waitFor(() => expect(sync.isDone()).toBe(true))
  })
})
