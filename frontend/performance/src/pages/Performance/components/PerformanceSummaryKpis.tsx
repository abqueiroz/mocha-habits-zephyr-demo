import { Chip } from '@mocha/design-system'
import { TrendingUp, Trophy, Zap } from 'lucide-react'
import { formatDay, formatNumber, useT } from '@mocha-demo/messages'
import type { Contribution, Profile } from '@mocha-demo/api-types'
import { StatCard, StatHint } from '@mocha-demo/ui'

/** Total score, active days and the best day. */
export function PerformanceSummaryKpis({ profile }: { profile: Profile }) {
  const t = useT('profile')
  const activeDaysCount = profile.contributions.filter(
    ({ count }) => count > 0,
  ).length
  const bestDay = profile.contributions.reduce<Contribution | null>(
    (best, item) => (!best || item.points > best.points ? item : best),
    null,
  )

  return (
    <section
      aria-label={t('performance.kpis')}
      className="stagger-children grid grid-cols-2 gap-3 sm:grid-cols-3 max-sm:[&>*:last-child:nth-child(odd)]:col-span-2"
    >
      <StatCard
        label={t('performance.totalScore')}
        icon={Trophy}
        tone="warning"
        value={formatNumber(profile.stats.points)}
        trailing={
          <Chip
            size="sm"
            variant="subtle"
            color="warning"
            label={t('performance.bonus', { count: profile.stats.bonusPoints })}
          />
        }
      />
      <StatCard
        label={t('performance.activeDays')}
        icon={TrendingUp}
        tone="success"
        value={formatNumber(activeDaysCount)}
        trailing={
          <StatHint>{t('performance.checkIns', { count: profile.stats.checkIns })}</StatHint>
        }
      />
      <StatCard
        label={t('performance.bestDay')}
        icon={Zap}
        tone="primary"
        value={
          bestDay && bestDay.points > 0
            ? t('performance.points', { count: bestDay.points })
            : t('performance.zeroPoints')
        }
        trailing={
          <StatHint>
            {bestDay && bestDay.count > 0
              ? t('performance.bestDayDetail', {
                  count: bestDay.count,
                  date: formatDay(bestDay.date),
                })
              : t('performance.noRecords')}
          </StatHint>
        }
      />
    </section>
  )
}
