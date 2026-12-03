/**
 * The Goals page with the recorded API: the list, the filters and the actions
 * a person takes, each checked against the request it sends.
 */
import { API, fixtures, renderPage, setupPageTests, nock } from '@mocha-demo/testing'
import { screen, waitFor, within } from '@testing-library/react'
import { GoalsPage } from './goals-page'

setupPageTests()

const goal = (title: string) => fixtures.goals.find((item) => item.title === title)!
const listed = () => fixtures.goals.filter((item) => screen.queryByRole('button', { name: item.title }))
const checkInResult = (title: string) => ({
  goal: { ...goal(title), doneToday: true },
  today: { checkIns: 1, bonus: 0, points: 10, nextTier: { checkIns: 3, bonus: 15 } },
  bonusEarned: 0,
})

describe('<GoalsPage>', () => {
  it('lists the active goals with their metrics', async () => {
    renderPage(<GoalsPage />)

    expect(await screen.findByRole('heading', { name: 'Goals' })).toBeInTheDocument()
    await screen.findByRole('button', { name: 'Read 10 pages' })
    expect(listed()).toHaveLength(fixtures.goals.length)
    expect(screen.getByRole('button', { name: /Archived \(1\)/ })).toBeInTheDocument()
  })

  it('filters by period', async () => {
    const { user } = renderPage(<GoalsPage />)
    await screen.findByRole('button', { name: 'Read 10 pages' })

    await user.click(screen.getByRole('radio', { name: 'Select Weekly' }))

    expect(listed().map((item) => item.period)).toEqual(
      fixtures.goals.filter((item) => item.period === 'weekly').map(() => 'weekly'),
    )
    expect(screen.queryByRole('button', { name: 'Read 10 pages' })).not.toBeInTheDocument()
  })

  it('searches by title', async () => {
    const { user } = renderPage(<GoalsPage />)
    await screen.findByRole('button', { name: 'Read 10 pages' })

    await user.type(screen.getByRole('searchbox'), 'spanish')

    await waitFor(() => expect(listed().map((item) => item.title)).toEqual(['Study Spanish']))
  })

  it('shows the archived goals, which can be restored', async () => {
    const restore = nock(API)
      .post(`/api/goals/${fixtures.goalsAll.find((item) => item.archivedAt)!.id}/unarchive`)
      .reply(200, { ...fixtures.goalsAll.find((item) => item.archivedAt)!, archivedAt: null })
    const { user } = renderPage(<GoalsPage />)

    await user.click(await screen.findByRole('button', { name: /Archived \(1\)/ }))
    await user.click(await screen.findByRole('button', { name: 'More actions for Learn the guitar' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Restore' }))

    expect(await screen.findByText('Goal restored')).toBeInTheDocument()
    expect(restore.isDone()).toBe(true)
  })

  it('completes a goal for today from its menu', async () => {
    const title = 'Read 10 pages'
    const checkIn = nock(API).post(`/api/goals/${goal(title).id}/check-in`).reply(200, checkInResult(title))
    const { user } = renderPage(<GoalsPage />)

    await user.click(await screen.findByRole('button', { name: `More actions for ${title}` }))
    await user.click(await screen.findByRole('menuitem', { name: 'Complete' }))

    await waitFor(() => expect(checkIn.isDone()).toBe(true))
  })

  it('archives a goal from its menu', async () => {
    const title = 'Call the family'
    const archive = nock(API)
      .post(`/api/goals/${goal(title).id}/archive`)
      .reply(200, { ...goal(title), archivedAt: fixtures.capturedAt })
    const { user } = renderPage(<GoalsPage />)

    await user.click(await screen.findByRole('button', { name: `More actions for ${title}` }))
    await user.click(await screen.findByRole('menuitem', { name: 'Archive' }))

    expect(await screen.findByText('Goal archived')).toBeInTheDocument()
    expect(archive.isDone()).toBe(true)
  })

  it('creates a goal through the dialog', async () => {
    const create = nock(API)
      .post('/api/goals', (body) => body.title === 'Learn to juggle' && body.period === 'daily')
      .reply(201, { ...goal('Read 10 pages'), id: 'new-goal', title: 'Learn to juggle' })
    const { user } = renderPage(<GoalsPage />)

    await user.click((await screen.findAllByRole('button', { name: 'New goal' }))[0])
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByRole('textbox', { name: "What's your goal?" }), 'Learn to juggle')
    await user.click(within(dialog).getByRole('button', { name: 'Create goal' }))

    await waitFor(() => expect(create.isDone()).toBe(true))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('shows the field error the API answers with', async () => {
    nock(API)
      .post('/api/goals')
      .reply(400, { message: 'validation.failed', errors: { fieldErrors: { title: ['validation.goalTitleTooLong'] } } })
    const { user } = renderPage(<GoalsPage />)

    await user.click((await screen.findAllByRole('button', { name: 'New goal' }))[0])
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByRole('textbox', { name: "What's your goal?" }), 'A title')
    await user.click(within(dialog).getByRole('button', { name: 'Create goal' }))

    expect(await within(dialog).findByText('Use at most 80 characters')).toBeInTheDocument()
  })
})
