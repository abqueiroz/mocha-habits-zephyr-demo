import '../../styles.css'
import { SelectField, Skeleton, Typography } from '@mocha/design-system'
import { useMe } from '@mocha-demo/api-client'
import { common, errorMessage, formatDate, formatNumber } from '@mocha-demo/i18n'
import { ErrorState, PageHeader, PageState, SectionCard, StatCard, StatHint } from '@mocha-demo/ui'
import { useAtomValue, useSetAtom } from 'jotai'
import { CalendarCheck, ChartColumn, Coins, Flame, Trophy } from 'lucide-react'
import { usePerformance } from '../../hooks/use-performance'
import { performanceText } from '../../i18n'
import { selectYearAtom, yearAtom } from '../../state'
import { GraphCard } from './components/graph-card'
import { WeekdayChart } from './components/weekday-chart'

const DAY_MS = 86_400_000
const LAST_12_MONTHS = 'last-12-months'

/** Exposed as `performance/PerformancePage`: the graph, totals and consistency. */
export default function PerformancePage() {
  const t = performanceText.useT()
  const tc = common.useT()
  const year = useAtomValue(yearAtom)
  const selectYear = useSetAtom(selectYearAtom)
  const performance = usePerformance(year)
  const me = useMe()

  if (performance.isPending) return <Skeleton variant="page" />
  if (performance.isError) {
    return <ErrorState title={errorMessage(performance.error)} onRetry={() => performance.refetch()} retrying={performance.isFetching} />
  }

  const data = performance.data
  const { stats } = data
  // Days that could have had a check-in: a year still running counts up to today.
  const today = me.data?.today ?? data.range.to
  const lastDay = data.range.to < today ? data.range.to : today
  const daysInRange = Math.round((Date.parse(lastDay) - Date.parse(data.range.from)) / DAY_MS) + 1

  return (
    <div className="pf:flex pf:flex-col pf:gap-5">
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={
          <SelectField
            size="sm"
            className="pf:w-48"
            value={year ? String(year) : LAST_12_MONTHS}
            onValueChange={(value) => selectYear(value === LAST_12_MONTHS ? null : Number(value))}
            options={[
              { value: LAST_12_MONTHS, label: t('range.last12') },
              ...data.years.map((item) => ({ value: String(item), label: String(item) })),
            ]}
          />
        }
      />
      <div className={`pf:flex pf:flex-col pf:gap-5 pf:transition-opacity ${performance.isPlaceholderData ? 'pf:opacity-60' : ''}`}>
        <div className="pf:grid pf:grid-cols-2 pf:gap-3 pf:lg:grid-cols-4">
          <StatCard label={t('stats.checkIns')} icon={CalendarCheck} tone="primary" value={formatNumber(stats.checkIns)} />
          <StatCard label={t('stats.points')} icon={Coins} tone="warning" value={formatNumber(stats.points)} />
          <StatCard
            label={t('stats.activeDays')}
            icon={ChartColumn}
            tone="success"
            value={formatNumber(stats.activeDays)}
            footer={<StatHint>{t('stats.activeShare', { percent: Math.round((stats.activeDays / Math.max(daysInRange, 1)) * 100) })}</StatHint>}
          />
          <StatCard
            label={t('stats.streak')}
            icon={Flame}
            tone="warning"
            value={tc('days', { count: stats.currentStreak })}
            footer={<StatHint>{t('stats.record', { count: stats.longestStreak })}</StatHint>}
          />
        </div>

        {stats.checkIns === 0 ? (
          <PageState state="no-data" title={t('empty.title')} description={t('empty.description')} />
        ) : (
          <>
            <GraphCard data={data} />
            <div className="pf:grid pf:gap-5 pf:lg:grid-cols-[2fr_1fr]">
              <WeekdayChart weekdays={data.weekdays} />
              {stats.bestDay && (
                <SectionCard title={t('bestDay.title')}>
                  <div className="pf:flex pf:items-center pf:gap-3">
                    <span className="pf:flex pf:size-11 pf:items-center pf:justify-center pf:rounded-xl pf:bg-warning-subtle/80 pf:text-warning-bold">
                      <Trophy className="pf:size-5" aria-hidden />
                    </span>
                    <div>
                      <Typography as="p" variant="h2">
                        {t('bestDay.value', { count: stats.bestDay.count })}
                      </Typography>
                      <Typography as="p" variant="body-2" color="secondary">
                        {formatDate(stats.bestDay.date, { dateStyle: 'long' })}
                      </Typography>
                    </div>
                  </div>
                </SectionCard>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
