import { API, nock, renderPage, setupPageTests } from '@mocha-demo/testing'
import { screen, waitFor, within } from '@testing-library/react'
import { OnboardingDialog } from './onboarding-dialog'

setupPageTests()

describe('<OnboardingDialog>', () => {
  it('opens on the first visit and walks through the four steps', async () => {
    const { user } = renderPage(<OnboardingDialog />)
    const dialog = await screen.findByRole('dialog')

    expect(within(dialog).getByText('1 of 4 · Overview')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Next' }))
    expect(within(dialog).getByText('2 of 4 · Smart goals')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Back' }))
    expect(within(dialog).getByText('1 of 4 · Overview')).toBeInTheDocument()
  })

  it('creates the suggested goals the person picks, in order, and closes', async () => {
    const titles: string[] = []
    const create = nock(API)
      .post('/api/goals', (body) => {
        titles.push(body.title)
        return true
      })
      .times(2)
      .reply(201, {})
    const { user } = renderPage(<OnboardingDialog />)
    const dialog = await screen.findByRole('dialog')

    for (let step = 0; step < 3; step += 1) await user.click(within(dialog).getByRole('button', { name: 'Next' }))
    await user.click(within(dialog).getByRole('button', { name: /Read 10 pages a day/ }))
    await user.click(within(dialog).getByRole('button', { name: /Drink 2 liters of water/ }))
    await user.click(within(dialog).getByRole('button', { name: 'Create 2 goals and start' }))

    await waitFor(() => expect(create.isDone()).toBe(true))
    expect(titles).toEqual(['Read 10 pages a day', 'Drink 2 liters of water'])
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('can be skipped, and stays closed afterwards', async () => {
    const { user, unmount } = renderPage(<OnboardingDialog />)

    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Skip tour' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    unmount()

    renderPage(<OnboardingDialog />)
    await new Promise((resolve) => setTimeout(resolve, 200))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
