/**
 * The create/edit dialog: what each way of filling it sends to the API.
 */
import { API, fixtures, nock, renderPage, setupPageTests } from '@mocha-demo/testing'
import { jest } from '@jest/globals'
import { screen, waitFor, within } from '@testing-library/react'
import { GoalDialog } from './goal-dialog'

setupPageTests()

const gatsby = fixtures.goals.find((goal) => goal.objective)!
const created = (title: string) => ({ ...fixtures.goals[0], id: 'created', title })

async function openNew() {
  const onOpenChange = jest.fn()
  const view = renderPage(<GoalDialog open onOpenChange={onOpenChange} />)
  const dialog = await screen.findByRole('dialog')
  return { ...view, dialog, onOpenChange }
}

describe('<GoalDialog> creating', () => {
  it('fills the form from a quick suggestion', async () => {
    const create = nock(API)
      .post('/api/goals', (body) => body.title === 'Read 10 pages')
      .reply(201, created('Read 10 pages'))
    const { user, dialog, onOpenChange } = await openNew()

    await user.click(within(dialog).getByRole('button', { name: /Read 10 pages/ }))
    await user.click(within(dialog).getByRole('button', { name: 'Create goal' }))

    await waitFor(() => expect(create.isDone()).toBe(true))
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
  })

  it('creates a goal with a numeric target', async () => {
    const create = nock(API)
      .post(
        '/api/goals',
        (body) => body.title === 'Run 100 km' && body.objective?.total === 100 && body.objective?.pace === 5,
      )
      .reply(201, created('Run 100 km'))
    const { user, dialog } = await openNew()

    await user.type(within(dialog).getByRole('textbox', { name: "What's your goal?" }), 'Run 100 km')
    await user.click(within(dialog).getByText('Numeric target (pages, km, min)'))
    const perCheckIn = within(dialog).getByRole('spinbutton', { name: 'Per check-in' })
    const total = within(dialog).getByRole('spinbutton', { name: 'Total target' })
    // Emptied, these fields fall back to 1, so a person selects the value and types over it.
    await user.tripleClick(perCheckIn)
    await user.keyboard('5')
    await user.tripleClick(total)
    await user.keyboard('100')
    await user.click(within(dialog).getByRole('button', { name: 'Create goal' }))

    await waitFor(() => expect(create.isDone()).toBe(true))
  })

  it('saves the setup as a template, offered next time', async () => {
    nock(API).post('/api/goals').reply(201, created('Stretch'))
    const { user, dialog, unmount } = await openNew()

    await user.type(within(dialog).getByRole('textbox', { name: "What's your goal?" }), 'Stretch')
    await user.click(within(dialog).getByText(/Extra options/))
    await user.click(await within(dialog).findByRole('switch', { name: 'Also save as a template' }))
    await user.click(within(dialog).getByRole('button', { name: 'Create goal' }))
    await waitFor(() => expect(JSON.parse(localStorage.getItem('mocha:goal-templates') ?? '[]')).toHaveLength(1))
    unmount()

    const next = await openNew()
    expect(within(next.dialog).getByRole('button', { name: 'Delete template Stretch' })).toBeInTheDocument()
    await next.user.click(within(next.dialog).getByRole('button', { name: 'Delete template Stretch' }))
    expect(within(next.dialog).queryByRole('button', { name: 'Delete template Stretch' })).not.toBeInTheDocument()
  })
})

describe('<GoalDialog> editing', () => {
  it('starts from the goal and saves the changes with PUT', async () => {
    const update = nock(API)
      .put(`/api/goals/${gatsby.id}`, (body) => body.title === 'Finish Gatsby' && body.objective?.total === gatsby.objective!.total)
      .reply(200, { ...gatsby, title: 'Finish Gatsby' })
    const { user } = renderPage(<GoalDialog open onOpenChange={() => {}} goal={gatsby} />)
    const dialog = await screen.findByRole('dialog')

    expect(within(dialog).getByRole('heading', { name: 'Edit goal' })).toBeInTheDocument()
    const title = within(dialog).getByRole('textbox', { name: "What's your goal?" })
    expect(title).toHaveValue(gatsby.title)
    await user.clear(title)
    await user.type(title, 'Finish Gatsby')
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))

    await waitFor(() => expect(update.isDone()).toBe(true))
  })
})
