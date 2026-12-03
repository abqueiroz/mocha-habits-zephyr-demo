import { jest } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ErrorState } from './page-state'

describe('<ErrorState>', () => {
  it('shows the title and, by default, the "check your connection" hint', () => {
    render(<ErrorState title="Couldn't load your goals" onRetry={() => {}} />)

    expect(screen.getByText("Couldn't load your goals")).toBeInTheDocument()
    expect(screen.getByText('Check your connection and try again.')).toBeInTheDocument()
  })

  it('shows a description of its own instead of the default', () => {
    render(<ErrorState title="Not found" description="This goal was deleted." onRetry={() => {}} />)

    expect(screen.getByText('This goal was deleted.')).toBeInTheDocument()
    expect(screen.queryByText('Check your connection and try again.')).not.toBeInTheDocument()
  })

  it('retries when the person presses "Try again"', async () => {
    const onRetry = jest.fn()
    render(<ErrorState title="Couldn't load" onRetry={onRetry} />)

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
