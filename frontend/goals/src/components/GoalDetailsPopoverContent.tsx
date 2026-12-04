import type { ReactNode } from 'react'
import { PopoverContent, ProgressBar, Typography } from '@mocha/design-system'
import { formatDay, formatNumber, frequencyLabel, useT } from '@mocha-demo/messages'
import type { Goal } from '@mocha-demo/api-types'

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 tabular-nums">
      <Typography as="span" variant="caption" color="secondary">
        {label}
      </Typography>
      <Typography as="span" variant="caption" weight="medium">
        {value}
      </Typography>
    </div>
  )
}

interface GoalDetailsPopoverContentProps {
  goal: Goal
  /** The chip beside the title. */
  status: ReactNode
  /** Shown after the period details. */
  children?: ReactNode
}

/**
 * A goal's details: its numeric target, if any, and its schedule. Opened from
 * the goal's title on Home (GoalRow) and on the Goals page's table.
 */
export function GoalDetailsPopoverContent({ goal, status, children }: GoalDetailsPopoverContentProps) {
  const t = useT(['goals', 'common'])
  const { count, target } = goal.progress
  const { objective } = goal
  const unit = objective?.unit ? ` ${objective.unit}` : ''

  return (
    <PopoverContent
      align="start"
      sideOffset={8}
      className="w-84 flex-col items-stretch gap-3.5 rounded-2xl border border-outline-1 p-4"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <Typography as="p" variant="body-2" weight="semibold">
            {goal.title}
          </Typography>
          {status}
        </div>
        {goal.description && (
          <Typography as="p" variant="caption" color="secondary" className="mt-1">
            {goal.description}
          </Typography>
        )}
      </div>

      {objective && (
        <div className="flex flex-col gap-2.5 rounded-xl bg-surface-2 p-3">
          <ProgressBar
            size="sm"
            showValue
            label={t('row.totalObjective')}
            value={Math.min(objective.completed, objective.total)}
            max={objective.total}
            aria-label={t('row.totalProgressOf', { title: goal.title })}
          />
          <div className="flex flex-col gap-1 pt-0.5">
            <DetailRow
              label={t('row.accumulated')}
              value={`${formatNumber(objective.completed)} / ${formatNumber(objective.total)}${unit}`}
            />
            <DetailRow
              label={t('row.remaining')}
              value={`${formatNumber(objective.remaining)}${unit}`}
            />
            <DetailRow
              label={t('row.todayGoal')}
              value={`${formatNumber(objective.todayDone)} / ${formatNumber(objective.todayTarget)}${unit}`}
            />
            <DetailRow
              label={t('row.initialPace')}
              value={t('row.perCheckIn', { amount: `${formatNumber(objective.pace)}${unit}` })}
            />
            <DetailRow
              label={t('row.recalibratedPace')}
              value={
                objective.remaining === 0
                  ? t('row.completed')
                  : t('row.perCheckIn', {
                      amount: `${formatNumber(objective.currentPace)}${unit}`,
                    })
              }
            />
            <DetailRow
              label={t('row.checkInsLeft')}
              value={formatNumber(objective.remainingCheckIns)}
            />
          </div>
        </div>
      )}

      <div className="flex flex-col gap-1 rounded-xl border border-outline-1 px-3 py-2.5">
        <DetailRow
          label={t('common:period.periodicity')}
          value={frequencyLabel(goal.period, goal.target)}
        />
        <DetailRow
          label={t('row.currentPeriod')}
          value={t('row.checkInsCount', { count, target })}
        />
        <DetailRow label={t('row.start')} value={formatDay(goal.startDate)} />
        {goal.endDate && (
          <DetailRow label={t('row.endDate')} value={formatDay(goal.endDate)} />
        )}
      </div>

      {children}
    </PopoverContent>
  )
}
