import { fixtures, renderPage, setupPageTests } from '@mocha-demo/testing'
import { screen, within } from '@testing-library/react'
import { GoalRow } from './goal-row'

setupPageTests()

const gatsby = fixtures.goals.find((goal) => goal.objective)!
const weekly = fixtures.goals.find((goal) => goal.period === 'weekly' && !goal.objective)!

describe('<GoalRow>', () => {
  it('summarizes a goal: frequency, visibility, progress in the period', () => {
    renderPage(
      <ul>
        <GoalRow goal={weekly} />
      </ul>,
    )

    expect(screen.getByText(weekly.title)).toBeInTheDocument()
    expect(screen.getByText(`${weekly.target}x a week`)).toBeInTheDocument()
    expect(screen.getByText(`${weekly.progress.count}/${weekly.progress.target}`)).toBeInTheDocument()
  })

  it("opens the details of a numeric target: what's done, left and today's goal", async () => {
    const { user } = renderPage(
      <ul>
        <GoalRow goal={gatsby} />
      </ul>,
    )

    await user.click(screen.getByRole('button', { name: new RegExp(gatsby.title.replace(/"/g, '.')) }))

    const details = await screen.findByRole('dialog')
    expect(within(details).getByText('Overall target')).toBeInTheDocument()
    expect(within(details).getByText('Remaining')).toBeInTheDocument()
    expect(within(details).getByText(`${gatsby.objective!.remaining} ${gatsby.objective!.unit}`)).toBeInTheDocument()
  })

  it('marks a goal done today, with its note, and one outside its period', () => {
    renderPage(
      <ul>
        <GoalRow goal={{ ...weekly, doneToday: true, todayNote: 'Felt great' }} />
        <GoalRow goal={{ ...gatsby, id: 'closed', title: 'Closed goal', canCheckIn: false, endDate: '2026-12-01' }} />
      </ul>,
    )

    expect(screen.getByText('"Felt great"')).toBeInTheDocument()
    expect(screen.getByText(/outside its dates/)).toBeInTheDocument()
    expect(screen.getByText(/Dec 1, 2026/)).toBeInTheDocument()
  })
})
