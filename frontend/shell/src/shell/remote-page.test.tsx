/**
 * RemotePage: a remote is a separate deploy that can be down while the shell
 * is up. Its failure must stay inside the page area, with a retry.
 */
import { jest } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RemotePage } from './remote-page'

const GoalsPage = () => <h1>Goals</h1>

beforeEach(() => {
  // The error boundary logs what it caught; expected here, so kept quiet.
  jest.spyOn(console, 'error').mockImplementation(() => {})
})

describe('<RemotePage>', () => {
  it("renders the remote's page once it loads", async () => {
    render(<RemotePage remote="goals" load={async () => ({ default: GoalsPage })} />)

    expect(await screen.findByRole('heading', { name: 'Goals' })).toBeInTheDocument()
  })

  it('keeps a failing page inside its box, naming the remote', async () => {
    const Broken = () => {
      throw new Error('render failed')
    }
    render(<RemotePage remote="goals" load={async () => ({ default: Broken })} />)

    expect(await screen.findByText('This part of the app (goals) could not be loaded.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })

  it('loads the remote on "Try again" after it was down', async () => {
    // The first fetch of remoteEntry.js fails (remote mid-deploy), the next works.
    let attempts = 0
    const load = async () => {
      attempts += 1
      if (attempts === 1) throw new Error('Failed to fetch remoteEntry.js')
      return { default: GoalsPage }
    }
    render(<RemotePage remote="goals" load={load} />)

    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('heading', { name: 'Goals' })).toBeInTheDocument()
    expect(attempts).toBe(2)
  })
})
