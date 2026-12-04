import { Chip, ProgressBar, Typography } from '@mocha/design-system'
import { CheckCircle2, Clock } from 'lucide-react'
import { formatNumber, useT } from '@mocha-demo/messages'
import type { Goal, GoalObjective } from '@mocha-demo/api-types'
import type { ProgressForecast } from '../hooks/useGoalProgressForm'
import { MetricCard } from './MetricCard'

interface ProgressPreviewProps {
  goal: Goal
  objective: GoalObjective
  forecast: ProgressForecast
}

/** Today's goal, the overall target and the pace, as they will be after saving. */
export function ProgressPreview({ goal, objective, forecast }: ProgressPreviewProps) {
  const t = useT('goals')
  const unit = objective.unit ? ` ${objective.unit}` : ''
  const {
    nextTodayDone,
    nextCompleted,
    nextRemaining,
    totalPercent,
    willConfirmToday,
    sessionsAfterToday,
    nextPace,
  } = forecast

  return (
    <div className="flex flex-col gap-3.5 rounded-2xl border border-outline-1 bg-surface-2/60 p-4">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Typography
              as="span"
              variant="caption"
              weight="medium"
              color="secondary"
            >
              {t('progress.todayGoal')}
            </Typography>
            <Chip
              size="sm"
              variant="subtle"
              color={willConfirmToday ? 'success' : 'warning'}
              label={willConfirmToday ? t('progress.confirmsDay') : t('progress.partial')}
            />
          </div>
          <Typography
            as="span"
            variant="caption"
            weight="semibold"
            color={willConfirmToday ? 'success' : 'primary'}
            className="tabular-nums"
          >
            {formatNumber(nextTodayDone)} /{' '}
            {formatNumber(objective.todayTarget)}
            {unit}
          </Typography>
        </div>
        <ProgressBar
          size="sm"
          value={Math.min(nextTodayDone, objective.todayTarget)}
          max={objective.todayTarget}
          aria-label={t('progress.todayProgressOf', { title: goal.title })}
        />
      </div>

      <div className="flex flex-col gap-1.5 border-t border-outline-1 pt-3">
        <div className="flex items-center justify-between gap-2">
          <Typography
            as="span"
            variant="caption"
            weight="medium"
            color="secondary"
          >
            {t('progress.totalObjective')}
          </Typography>
          <Typography
            as="span"
            variant="caption"
            weight="semibold"
            className="tabular-nums"
          >
            {formatNumber(Math.min(nextCompleted, objective.total))} /{' '}
            {formatNumber(objective.total)}
            {unit} ({totalPercent}%)
          </Typography>
        </div>
        <ProgressBar
          size="sm"
          value={Math.min(nextCompleted, objective.total)}
          max={objective.total}
          aria-label={t('progress.totalProgressOf', { title: goal.title })}
        />
      </div>

      <div className="grid grid-cols-3 gap-2 pt-0.5">
        <MetricCard
          label={t('progress.initialPace')}
          value={`${formatNumber(objective.pace)}${unit}`}
        />
        <MetricCard
          label={t('progress.newPace')}
          value={
            nextRemaining === 0
              ? t('progress.completed')
              : `${formatNumber(nextPace)}${unit}`
          }
          highlight={nextRemaining === 0 || nextPace < objective.pace}
        />
        <MetricCard
          label={t('progress.remaining')}
          value={`${formatNumber(nextRemaining)}${unit}`}
        />
      </div>

      <div className="flex items-center gap-2 rounded-xl bg-surface-1 px-3 py-2">
        {willConfirmToday ? (
          <CheckCircle2
            className="size-4 shrink-0 text-success-bold"
            aria-hidden
          />
        ) : (
          <Clock
            className="size-4 shrink-0 text-warning-bold"
            aria-hidden
          />
        )}
        <Typography
          as="p"
          variant="caption"
          color={willConfirmToday ? 'success' : 'secondary'}
        >
          {nextRemaining === 0
            ? t('progress.completesAll')
            : willConfirmToday
              ? t('progress.confirmsToday', {
                  sessions: formatNumber(sessionsAfterToday),
                  pace: `${formatNumber(nextPace)}${unit}`,
                })
              : t('progress.missingToday', {
                  amount: `${formatNumber(Math.max(0, objective.todayTarget - nextTodayDone))}${unit}`,
                })}
        </Typography>
      </div>
    </div>
  )
}
