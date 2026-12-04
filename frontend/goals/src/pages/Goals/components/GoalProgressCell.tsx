import { ProgressBar, Typography } from '@mocha/design-system'
import { formatNumber, useT } from '@mocha-demo/messages'
import type { Goal } from '@mocha-demo/api-types'

/** The "Progress" column: the overall target, or the period's check-ins. */
export function GoalProgressCell({ goal }: { goal: Goal }) {
  const t = useT('goals')
  const { objective } = goal

  if (objective) {
    const unit = objective.unit ? ` ${objective.unit}` : ''
    const isRecalibrated =
      objective.remaining > 0 &&
      objective.currentPace !== objective.pace
    return (
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex min-w-0 items-center gap-2">
          <ProgressBar
            className="min-w-14 flex-1"
            size="sm"
            value={Math.min(objective.completed, objective.total)}
            max={objective.total}
            aria-label={t('row.objectiveOf', { title: goal.title })}
          />
          <Typography
            as="span"
            variant="caption"
            weight="medium"
            className="shrink-0 tabular-nums"
          >
            {formatNumber(objective.completed)}/
            {formatNumber(objective.total)}
            {unit}
          </Typography>
        </div>
        <Typography
          as="span"
          variant="caption"
          color="secondary"
          className="block truncate tabular-nums"
        >
          {t('page.today', {
            done: formatNumber(objective.todayDone),
            target: `${formatNumber(objective.todayTarget)}${unit}`,
          })}
          {isRecalibrated &&
            ` · ${t('page.pace', { amount: `${formatNumber(objective.currentPace)}${unit}` })}`}
        </Typography>
      </div>
    )
  }

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <div className="flex min-w-0 items-center gap-2">
        <ProgressBar
          className="min-w-14 flex-1"
          size="sm"
          value={Math.min(goal.progress.count, goal.progress.target)}
          max={goal.progress.target}
          aria-label={t('row.progressOf', { title: goal.title })}
        />
        <Typography
          as="span"
          variant="caption"
          weight="medium"
          className="shrink-0 tabular-nums"
        >
          {goal.progress.count}/{goal.progress.target}
        </Typography>
      </div>
      <Typography
        as="span"
        variant="caption"
        color="secondary"
        className="block truncate"
      >
        {goal.period === 'daily' ? t('page.dailyCheckIn') : t('page.periodCheckIns')}
      </Typography>
    </div>
  )
}
