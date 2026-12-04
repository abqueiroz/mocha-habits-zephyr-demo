import { Chip, Typography } from '@mocha/design-system'
import { Calendar } from 'lucide-react'
import { useT } from '@mocha-demo/messages'
import type { Profile } from '@mocha-demo/api-types'
import { useWeekdayStats } from '../hooks/useWeekdayStats'

/** Check-ins per weekday, as bars. */
export function WeekdayConsistencyChart({ profile }: { profile: Profile }) {
  const t = useT('profile')
  const weekdayStats = useWeekdayStats(profile.contributions)

  return (
    <section className="flex flex-col justify-between gap-4 rounded-xl border border-outline-1 bg-surface-1 p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Calendar className="size-5 text-primary-main" aria-hidden />
            <Typography as="h2" variant="h3">
              {t('performance.weekdays')}
            </Typography>
          </div>
          <Typography as="p" variant="caption" color="secondary" className="mt-0.5">
            {t('performance.weekdaysHint')}
          </Typography>
        </div>
        {weekdayStats.bestDayLabel && (
          <Chip
            size="sm"
            variant="subtle"
            color="info"
            label={t('performance.bestWeekday', { day: weekdayStats.bestDayLabel })}
          />
        )}
      </div>

      <div className="flex flex-col gap-3">
        {weekdayStats.items.map((item) => (
          <div
            key={item.label}
            className="grid grid-cols-[44px_minmax(0,1fr)_96px] items-center gap-3"
          >
            <Typography as="span" variant="body-2" weight="medium">
              {item.label}
            </Typography>
            <div className="h-2.5 overflow-hidden rounded-full bg-surface-3">
              <div
                className="h-full rounded-full bg-primary-main transition-all"
                style={{ width: `${Math.max(item.count > 0 ? 6 : 0, item.pct)}%` }}
              />
            </div>
            <Typography
              as="span"
              variant="caption"
              color="secondary"
              className="text-right tabular-nums"
            >
              {t('performance.weekdayCheckIns', { count: item.count })}
            </Typography>
          </div>
        ))}
      </div>
    </section>
  )
}
