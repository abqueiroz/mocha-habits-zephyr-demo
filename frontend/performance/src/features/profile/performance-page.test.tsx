/**
 * The Performance page with the recorded API: the summary, the graph and its
 * years, and the actions on the profile (badge, shields, ID).
 */
import { API, fixtures, nock, renderPage, setupPageTests } from '@mocha-demo/testing'
import { screen, waitFor, within } from '@testing-library/react'
import { PerformancePage } from './performance-page'

setupPageTests()

const { profile } = fixtures
const fmt = (value: number) => value.toLocaleString('en-US')

describe('<PerformancePage>', () => {
  it("summarizes the person's progress over the last 12 months", async () => {
    renderPage(<PerformancePage />)

    expect(await screen.findByRole('heading', { name: 'Performance' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: /check-ins in the last 12 months/ })).toBeInTheDocument()
    expect(screen.getByText('Total points')).toBeInTheDocument()
    expect(screen.getAllByText(fmt(profile.stats.points)).length).toBeGreaterThan(0)
    expect(screen.getByRole('img', { name: /Graph of goals done/ })).toBeInTheDocument()
  })

  it('switches the graph to a calendar year', async () => {
    const lastYear = profile.years.find((year) => year !== profile.years[0])!
    const yearRequest = nock(API)
      .get(`/api/profiles/${profile.user.publicId}`)
      .query({ year: String(lastYear) })
      .reply(200, { ...profile, year: lastYear, range: { from: `${lastYear}-01-01`, to: `${lastYear}-12-31` } })
    const { user } = renderPage(<PerformancePage />)

    await user.click(await screen.findByRole('button', { name: String(lastYear) }))

    await waitFor(() => expect(yearRequest.isDone()).toBe(true))
    expect(await screen.findByRole('heading', { name: new RegExp(`in ${lastYear}`) })).toBeInTheDocument()
  })

  it('changes the range of the progress chart', async () => {
    const { user } = renderPage(<PerformancePage />)

    const monthly = await screen.findByRole('radio', { name: 'Select By month' })
    await user.click(monthly)

    expect(monthly).toBeChecked()
  })

  it('shows more of the recent activity on demand', async () => {
    const { user } = renderPage(<PerformancePage />)
    const before = (await screen.findAllByRole('heading', { name: /^[A-Z][a-z]+ \d{4}$/ })).length

    await user.click(screen.getByRole('button', { name: 'Show more activity' }))

    await waitFor(() =>
      expect(screen.getAllByRole('heading', { name: /^[A-Z][a-z]+ \d{4}$/ }).length).toBeGreaterThan(before),
    )
  })

  it('features a badge on the profile', async () => {
    const select = nock(API)
      .put('/api/badges/selected', { badgeId: 'streak-30' })
      .reply(200, { ...fixtures.badges, selectedBadgeId: 'streak-30' })
    const { user } = renderPage(<PerformancePage />)

    await user.click(await screen.findByRole('button', { name: 'Choose a badge' }))
    const picker = await screen.findByRole('dialog')
    // streak-30, unlocked in the recorded data.
    await user.click(await within(picker).findByRole('button', { name: 'Show the Devoted badge on the profile' }))

    await waitFor(() => expect(select.isDone()).toBe(true))
    expect(await screen.findByText('Featured badge updated!')).toBeInTheDocument()
  })

  it('buys a streak shield with points', async () => {
    const buy = nock(API)
      .post('/api/profiles/streak-shields/buy')
      .reply(200, { ...profile, streakShields: { ...profile.streakShields!, available: profile.streakShields!.available + 1 } })
    const { user } = renderPage(<PerformancePage />)

    await user.click(await screen.findByRole('button', { name: 'Buy a shield (500 pts)' }))

    expect(await screen.findByText('Streak shield acquired!')).toBeInTheDocument()
    expect(buy.isDone()).toBe(true)
  })

  it('uses a shield for a rest day today', async () => {
    const use = nock(API).post('/api/profiles/streak-shields/use').reply(200, profile)
    const { user } = renderPage(<PerformancePage />)

    await user.click(await screen.findByRole('button', { name: 'Take a rest day today' }))
    const confirm = screen.queryByRole('alertdialog') ?? screen.queryByRole('dialog')
    if (confirm) await user.click(within(confirm).getAllByRole('button').at(-1)!)

    expect(await screen.findByText('Shield activated!')).toBeInTheDocument()
    expect(use.isDone()).toBe(true)
  })

  it('copies the public ID', async () => {
    const { user } = renderPage(<PerformancePage />)

    await user.click(await screen.findByRole('button', { name: `Copy ID ${profile.user.publicId}` }))

    expect(await screen.findByText('ID copied')).toBeInTheDocument()
    expect(await navigator.clipboard.readText()).toBe(profile.user.publicId)
  })
})
