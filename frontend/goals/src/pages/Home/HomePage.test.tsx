/**
 * The Home page with the recorded API: today's summary, the checklist and the
 * check-ins a person makes from it, each checked against its request.
 */
import { API, fixtures, nock, renderPage, setupPageTests } from '@mocha-demo/testing'
import { screen, waitFor, within } from '@testing-library/react'
import HomePage from '.'

setupPageTests()

const goal = (title: string) => fixtures.goals.find((item) => item.title === title)!
const result = (title: string, changes: object = {}) => ({
  goal: { ...goal(title), doneToday: true, ...changes },
  today: { checkIns: 1, bonus: 0, points: 10, nextTier: { checkIns: 3, bonus: 15 } },
  bonusEarned: 0,
})

describe('<HomePage>', () => {
  it("shows today's date, the greeting and the day's numbers", async () => {
    renderPage(<HomePage />)

    expect(await screen.findByRole('heading', { name: 'Today, Dec 3, 2026' })).toBeInTheDocument()
    expect(screen.getByText(/Hi, Guest/)).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: "Today's checklist" })).toBeInTheDocument()
    expect(screen.getByText(`Total: ${fixtures.homeProfile.stats.points.toLocaleString('en-US')} pts`)).toBeInTheDocument()
  })

  it('lists the goals still to do today, one checkbox each', async () => {
    renderPage(<HomePage />)

    const boxes = await screen.findAllByRole('checkbox', { name: /^Complete / })
    expect(boxes.length).toBeGreaterThan(0)
    expect(boxes.every((box) => !(box as HTMLInputElement).checked)).toBe(true)
  })

  it('checks a goal off with one click', async () => {
    const title = 'Read 10 pages'
    const checkIn = nock(API).post(`/api/goals/${goal(title).id}/check-in`).reply(200, result(title))
    const { user } = renderPage(<HomePage />)

    await user.click(await screen.findByRole('checkbox', { name: `Complete ${title}` }))

    await waitFor(() => expect(checkIn.isDone()).toBe(true))
    expect(await screen.findByText('Goal done!')).toBeInTheDocument()
  })

  it('completes a goal with a note', async () => {
    const title = 'Drink 2 L of water'
    const checkIn = nock(API)
      .post(`/api/goals/${goal(title).id}/check-in`, (body) => body.note === 'Two bottles')
      .reply(200, result(title, { todayNote: 'Two bottles' }))
    const { user } = renderPage(<HomePage />)

    await user.click(await screen.findByRole('button', { name: `Note for ${title}` }))
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByRole('textbox'), 'Two bottles')
    await user.click(within(dialog).getByRole('button', { name: /Save|Complete/ }))

    await waitFor(() => expect(checkIn.isDone()).toBe(true))
  })

  it('logs progress on a goal with a numeric target', async () => {
    const title = 'Read "The Great Gatsby"'
    const checkIn = nock(API)
      .post(`/api/goals/${goal(title).id}/check-in`, (body) => typeof body.amount === 'number')
      .reply(200, result(title))
    const { user } = renderPage(<HomePage />)

    await user.click(await screen.findByRole('button', { name: `Log progress on ${title}` }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getAllByRole('button').find((button) => /log|save|confirm/i.test(button.textContent ?? ''))!)

    await waitFor(() => expect(checkIn.isDone()).toBe(true))
  })

  it('opens the details of the daily bonus combo', async () => {
    const { user } = renderPage(<HomePage />)

    const combo = await screen.findByRole('button', { name: /Daily bonus combo/ })
    await user.click(combo)

    expect(combo).toHaveAttribute('aria-expanded', 'true')
  })

  it('shows and hides the goals already completed this period', async () => {
    const { user } = renderPage(<HomePage />)

    const toggle = await screen.findByRole('button', { name: /Completed \(\d+\)/ })
    await user.click(toggle)
    expect(within(toggle).getByText('Hide')).toBeInTheDocument()

    await user.click(toggle)
    expect(within(toggle).getByText('Show')).toBeInTheDocument()
  })
})
