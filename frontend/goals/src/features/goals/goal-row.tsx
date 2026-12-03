// From Mocha Habits (frontend/src/features/goals/goal-row.tsx), without the challenge chip.
import type { ReactNode } from 'react'
import {
  Chip,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ProgressBar,
  Typography,
} from '@mocha/design-system'
import { Globe, Lock, MessageSquareText } from 'lucide-react'
import { formatDay, formatNumber, frequencyLabel } from '@mocha-demo/messages'
import type { Goal } from '@mocha-demo/api-types'
import { useT } from '@mocha-demo/messages'

interface GoalRowProps {
  goal: Goal
  leading?: ReactNode
  actions?: ReactNode
}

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

export function GoalRow({ goal, leading, actions }: GoalRowProps) {
  const t = useT(['goals', 'common'])
  const { count, target, completed } = goal.progress
  const { objective } = goal
  const unit = objective?.unit ? ` ${objective.unit}` : ''
  const VisibilityIcon = goal.visibility === 'public' ? Globe : Lock
  const metaParts: ReactNode[] = [
    frequencyLabel(goal.period, goal.target),
    <>
      <VisibilityIcon className="size-3" aria-hidden />
      {goal.visibility === 'public' ? t('row.public') : t('row.private')}
    </>,
  ]
  if (objective) {
    metaParts.push(t('row.todayTarget', { amount: `${formatNumber(objective.todayTarget)}${unit}` }))
    if (
      objective.currentPace > 0 &&
      objective.currentPace !== objective.pace &&
      objective.currentPace !== objective.todayTarget
    ) {
      metaParts.push(t('row.pace', { amount: `${formatNumber(objective.currentPace)}${unit}` }))
    }
  }
  if (goal.endDate) metaParts.push(t('row.until', { date: formatDay(goal.endDate) }))
  if (!goal.canCheckIn) metaParts.push(t('row.outsidePeriod'))

  return (
    <li
      className={`flex items-center gap-3 rounded-xl border p-3 transition-colors duration-300 ${
        goal.doneToday || completed
          ? 'border-success-main/30 bg-success-subtle/25 hover:bg-success-subtle/40'
          : 'border-outline-1 hover:bg-surface-2/40'
      }`}
    >
      {leading}
      <Popover>
        <PopoverTrigger asChild>
          <div
            role="button"
            tabIndex={0}
            aria-label={t('row.details', { title: goal.title })}
            className="min-w-0 flex-1 cursor-pointer text-left outline-hidden"
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                event.currentTarget.click()
              }
            }}
          >
            <div className="flex min-w-0 items-center gap-2">
              <Typography as="span" variant="body-2" weight="medium" className="truncate">
                {goal.title}
              </Typography>
            </div>
            <Typography
              as="p"
              variant="caption"
              color="secondary"
              className="mt-0.5 flex flex-wrap items-center gap-x-1"
            >
              {metaParts.map((part, index) => (
                // The dot stays with the part before it, so a wrapped line never starts with one.
                <span key={index} className="inline-flex items-center gap-1 whitespace-nowrap">
                  {part}
                  {index < metaParts.length - 1 && <span aria-hidden>·</span>}
                </span>
              ))}
            </Typography>
            {goal.description && (
              <Typography as="p" variant="caption" color="secondary" className="mt-1 line-clamp-2">
                {goal.description}
              </Typography>
            )}
            {goal.todayNote && (
              <Typography
                as="p"
                variant="caption"
                color="primary"
                className="mt-1 inline-flex items-center gap-1.5 italic"
              >
                <MessageSquareText className="size-3 shrink-0" aria-hidden />
                <span className="truncate">"{goal.todayNote}"</span>
              </Typography>
            )}
            {objective && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <ProgressBar
                  className="max-w-56 flex-1"
                  size="sm"
                  value={Math.min(objective.completed, objective.total)}
                  max={objective.total}
                  aria-label={t('row.objectiveOf', { title: goal.title })}
                />
                <Typography
                  as="span"
                  variant="caption"
                  color={objective.remaining === 0 ? 'success' : 'secondary'}
                >
                  {formatNumber(objective.completed)}/{formatNumber(objective.total)}
                  {unit}
                  {objective.todayDone > 0 &&
                    ` · ${t('row.todayProgress', {
                      done: formatNumber(objective.todayDone),
                      target: formatNumber(objective.todayTarget),
                    })}`}
                </Typography>
              </div>
            )}
            {goal.period !== 'daily' && (
              <div className="mt-2 flex items-center gap-2">
                <ProgressBar
                  className="max-w-48 flex-1"
                  size="sm"
                  value={Math.min(count, target)}
                  max={target}
                  aria-label={t('row.progressOf', { title: goal.title })}
                />
                <Typography
                  as="span"
                  variant="caption"
                  color={completed ? 'success' : 'secondary'}
                >
                  {count}/{target}
                </Typography>
              </div>
            )}
          </div>
        </PopoverTrigger>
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
              <Chip
                size="sm"
                variant="subtle"
                color={goal.doneToday ? 'success' : 'default'}
                label={goal.doneToday ? t('row.doneToday') : t('row.pending')}
              />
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
        </PopoverContent>
      </Popover>
      {actions}
    </li>
  )
}
