import { Chip, ProgressBar, Typography } from '@mocha/design-system'
import { formatNumber, frequencyLabel, useT } from '@mocha-demo/messages'
import type { Goal, GoalObjective } from '@mocha-demo/api-types'

/** A goal with a numeric target: how far along it is, and its pace. */
export function ObjectiveCard({ goal, objective: obj }: { goal: Goal; objective: GoalObjective }) {
  const t = useT('profile')
  const unit = obj.unit ? ` ${obj.unit}` : ''
  const pct = Math.min(
    100,
    Math.round((obj.completed / Math.max(1, obj.total)) * 100),
  )
  const recalibrated = obj.currentPace !== obj.pace && obj.remaining > 0

  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-outline-1 bg-surface-2/30 p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Typography as="h3" variant="body-1" weight="semibold" className="truncate">
            {goal.title}
          </Typography>
          <Typography as="p" variant="caption" color="secondary">
            {frequencyLabel(goal.period, goal.target)}
          </Typography>
        </div>
        <Chip
          size="sm"
          variant="subtle"
          color={obj.remaining === 0 ? 'success' : recalibrated ? 'info' : 'default'}
          label={
            obj.remaining === 0
              ? t('performance.objectiveDone')
              : recalibrated
                ? t('performance.recalibrated', {
                    amount: `${formatNumber(obj.currentPace)}${unit}`,
                  })
                : t('performance.pace', { amount: `${formatNumber(obj.pace)}${unit}` })
          }
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between text-xs tabular-nums">
          <span className="font-semibold text-primary-main">
            {t('performance.pctDone', { pct })}
          </span>
          <span className="text-content-secondary">
            {formatNumber(obj.completed)} / {formatNumber(obj.total)}
            {unit}
          </span>
        </div>
        <ProgressBar
          size="sm"
          value={Math.min(obj.completed, obj.total)}
          max={obj.total}
          aria-label={t('performance.progressOf', { title: goal.title })}
        />
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-lg bg-surface-1 p-2.5 text-center text-xs tabular-nums">
        <div>
          <Typography as="p" variant="caption" color="secondary">
            {t('performance.initialPace')}
          </Typography>
          <Typography as="p" variant="caption" weight="semibold">
            {formatNumber(obj.pace)}
            {unit}
          </Typography>
        </div>
        <div>
          <Typography as="p" variant="caption" color="secondary">
            {t('performance.currentPace')}
          </Typography>
          <Typography as="p" variant="caption" weight="semibold">
            {formatNumber(obj.currentPace)}
            {unit}
          </Typography>
        </div>
        <div>
          <Typography as="p" variant="caption" color="secondary">
            {t('performance.sessionsLeft')}
          </Typography>
          <Typography as="p" variant="caption" weight="semibold">
            {formatNumber(obj.remainingCheckIns)}
          </Typography>
        </div>
      </div>
    </div>
  )
}
