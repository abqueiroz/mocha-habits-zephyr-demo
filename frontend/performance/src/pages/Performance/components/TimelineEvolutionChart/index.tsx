import { useState } from 'react'
import { SegmentButton, Typography } from '@mocha/design-system'
import { useT } from '@mocha-demo/messages'
import type { Profile } from '@mocha-demo/api-types'
import { useTimelineSeries, type TimelineRange } from './hooks/useTimelineSeries'

/** Points per day (or month), with the bonus share of each bar. */
export function TimelineEvolutionChart({ profile }: { profile: Profile }) {
  const [rangeMode, setRangeMode] = useState<TimelineRange>('14d')
  const t = useT('profile')
  const { series, maxPoints, totalPoints, totalCheckIns, totalBonus } =
    useTimelineSeries(profile, rangeMode)
  const columns = `repeat(${Math.max(1, series.length)}, minmax(0, 1fr))`

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-outline-1 bg-surface-1 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Typography as="h2" variant="h3">
            {t('performance.timeline')}
          </Typography>
          <Typography as="p" variant="caption" color="secondary">
            {t('performance.timelineSummary', {
              checkIns: t('performance.checkIns', { count: totalCheckIns }),
              points: totalPoints,
              bonus:
                totalBonus > 0
                  ? t('performance.includingBonus', { count: totalBonus })
                  : t('performance.noBonus'),
            })}
          </Typography>
        </div>

        <SegmentButton
          fullWidth
          options={[
            { value: '14d', label: t('performance.days14') },
            { value: '30d', label: t('performance.days30') },
            { value: 'months', label: t('performance.byMonth') },
          ]}
          value={rangeMode}
          onChange={(val) => setRangeMode(val as TimelineRange)}
        />
      </div>

      <div className="flex flex-col gap-2 pt-2">
        <div
          className="grid h-48 items-end gap-1.5 border-b border-outline-1 pb-2 pt-6"
          style={{ gridTemplateColumns: columns }}
        >
          {series.map((item) => {
            const totalHeightPct =
              item.points > 0
                ? Math.max(10, Math.round((item.points / maxPoints) * 100))
                : 4
            const bonusRatio =
              item.points > 0 ? Math.round((item.bonus / item.points) * 100) : 0

            return (
              <div
                key={item.key}
                title={t('performance.barTitle', {
                  label: item.label,
                  checkIns: t('performance.checkIns', { count: item.count }),
                  points: item.points,
                })}
                className="group relative flex h-full flex-col items-center justify-end"
              >
                {item.points > 0 && (
                  <span className="mb-1 text-[10px] font-semibold tabular-nums text-content-secondary opacity-0 transition-opacity group-hover:opacity-100 sm:opacity-100">
                    {item.points}
                  </span>
                )}
                <div
                  className={`flex w-full max-w-9 flex-col overflow-hidden rounded-t-md transition-all ${item.points > 0
                      ? 'bg-heat-3 group-hover:bg-heat-4'
                      : 'bg-surface-3'
                    }`}
                  style={{ height: `${totalHeightPct}%` }}
                >
                  {bonusRatio > 0 && (
                    <div
                      className="w-full bg-warning-bold/85"
                      style={{ height: `${bonusRatio}%` }}
                    />
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className="grid gap-1 text-center" style={{ gridTemplateColumns: columns }}>
          {series.map((item, index) => {
            const showLabel =
              rangeMode !== '30d' || index % 3 === 0 || index === series.length - 1
            return (
              <span
                key={item.key}
                className="truncate text-[10px] tabular-nums text-content-secondary"
              >
                {showLabel ? item.shortLabel : ''}
              </span>
            )
          })}
        </div>

        <div className="mt-1 flex flex-wrap items-center justify-end gap-4 text-xs text-content-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-xs bg-heat-3" />
            {t('performance.legendCheckIns')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-xs bg-warning-bold/85" />
            {t('performance.legendBonus')}
          </span>
        </div>
      </div>
    </section>
  )
}
