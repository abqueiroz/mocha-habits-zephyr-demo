import { jest } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Flame } from 'lucide-react'
import { StatCard, StatHint } from './stat-card'

describe('<StatCard>', () => {
  it('shows the label, the value and its context', () => {
    render(
      <StatCard
        label="Current streak"
        icon={Flame}
        value="8 days"
        trailing={<StatHint>Check in once</StatHint>}
        footer={<StatHint>Best: 44 days</StatHint>}
      />,
    )

    expect(screen.getByText('Current streak')).toBeInTheDocument()
    expect(screen.getByText('8 days')).toBeInTheDocument()
    expect(screen.getByText('Check in once')).toBeInTheDocument()
    expect(screen.getByText('Best: 44 days')).toBeInTheDocument()
  })

  it('is plain content, not a control, without onClick', () => {
    render(<StatCard label="Today's goals" icon={Flame} value="0/9" />)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('works as a filter toggle: pressed state and click', async () => {
    const onClick = jest.fn()
    const { rerender } = render(
      <StatCard label="Pending" icon={Flame} value="8" onClick={onClick} selected={false} />,
    )
    const toggle = screen.getByRole('button', { name: /Pending/ })

    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(toggle)
    expect(onClick).toHaveBeenCalledTimes(1)

    rerender(<StatCard label="Pending" icon={Flame} value="8" onClick={onClick} selected />)
    expect(screen.getByRole('button', { name: /Pending/ })).toHaveAttribute('aria-pressed', 'true')
  })
})
