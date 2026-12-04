import { ProgressBar } from '@mocha/design-system'
import { CheckCircle2, Clock, Target } from 'lucide-react'
import { StatCard, StatHint } from '@mocha-demo/ui'
import { formatNumber, useT } from '@mocha-demo/messages'
import type { GoalsMetrics as Metrics } from '../hooks/useGoalsMetrics'
import type { StatusFilter, TypeFilter } from '../types'

interface GoalsMetricsProps {
  metrics: Metrics
  status: StatusFilter
  type: TypeFilter
  onToggleStatus: (status: Exclude<StatusFilter, 'all'>) => void
  onToggleType: (type: Exclude<TypeFilter, 'all'>) => void
}

/** The metric cards. Each one also filters the table by what it counts. */
export function GoalsMetrics({
  metrics,
  status,
  type,
  onToggleStatus,
  onToggleType,
}: GoalsMetricsProps) {
  const t = useT('goals')

  return (
    <section
      aria-label={t('page.metrics.label')}
      className="stagger-children grid grid-cols-2 gap-3 lg:grid-cols-3 max-lg:[&>*:last-child:nth-child(odd)]:col-span-2"
    >
      <StatCard
        label={t('page.metrics.doneToday')}
        icon={CheckCircle2}
        tone="success"
        value={formatNumber(metrics.doneToday)}
        trailing={
          <StatHint>
            {t('page.metrics.ofActive', { total: formatNumber(metrics.checkInableCount) })}
          </StatHint>
        }
        footer={
          <ProgressBar
            size="sm"
            value={metrics.rate}
            max={100}
            aria-label={t('page.metrics.doneTodayAria')}
          />
        }
        selected={status === 'done_today'}
        onClick={() => onToggleStatus('done_today')}
      />
      <StatCard
        label={t('page.metrics.pending')}
        icon={Clock}
        tone="warning"
        value={formatNumber(metrics.pending)}
        trailing={<StatHint>{t('page.metrics.doneTodayRate', { rate: metrics.rate })}</StatHint>}
        selected={status === 'pending'}
        onClick={() => onToggleStatus('pending')}
      />
      <StatCard
        label={t('page.metrics.withObjective')}
        icon={Target}
        tone="primary"
        value={formatNumber(metrics.withObjective)}
        trailing={
          <StatHint>
            {metrics.recalibrated > 0
              ? t('page.metrics.recalibrated', { count: metrics.recalibrated })
              : t('page.metrics.onPace')}
          </StatHint>
        }
        selected={type === 'objective'}
        onClick={() => onToggleType('objective')}
      />
    </section>
  )
}
