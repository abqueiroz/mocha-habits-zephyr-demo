import { Typography } from '@mocha/design-system'
import { formatDay, frequencyLabel, useT } from '@mocha-demo/messages'
import type { Goal } from '@mocha-demo/api-types'

export function GoalFrequencyCell({ goal }: { goal: Goal }) {
  const t = useT('goals')
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <Typography
        as="span"
        variant="caption"
        weight="medium"
        className="truncate"
      >
        {frequencyLabel(goal.period, goal.target)}
      </Typography>
      {goal.endDate && (
        <Typography
          as="span"
          variant="caption"
          color="secondary"
          className="truncate"
        >
          {t('page.until', { date: formatDay(goal.endDate) })}
        </Typography>
      )}
    </div>
  )
}
