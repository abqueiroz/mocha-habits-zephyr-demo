import { Chip, ProgressBar } from '@mocha/design-system'
import { CheckCircle2, Flame, Sparkles } from 'lucide-react'
import { formatNumber, useT } from '@mocha-demo/messages'
import type { HomeProfile } from '@mocha-demo/api-types'
import { StatCard, StatHint } from '@mocha-demo/ui'
import { getDaySummary, isTodayFrozen } from '../utils/daySummary'

/** The day's cards: goals done, points earned and the streak. */
export function HomeKpis({ profile }: { profile: HomeProfile }) {
  const t = useT('home')
  const {
    activeCount,
    doneGoalsCount,
    pendingGoalsCount,
    dayComplete,
    dayCompletionPct,
    objectiveCount,
    objectiveDoneToday,
  } = getDaySummary(profile)
  const frozen = isTodayFrozen(profile)

  return (
    <section
      aria-label={t('page.kpis')}
      className="stagger-children grid grid-cols-2 gap-3 sm:grid-cols-3 max-sm:[&>*:last-child:nth-child(odd)]:col-span-2"
    >
      <StatCard
        label={t('page.goalsToday')}
        icon={CheckCircle2}
        tone="success"
        value={`${doneGoalsCount}/${activeCount}`}
        trailing={
          <Chip
            size="sm"
            variant="subtle"
            color={dayComplete ? 'success' : 'default'}
            label={
              dayComplete
                ? t('page.dayComplete')
                : t('page.pending', { count: pendingGoalsCount })
            }
          />
        }
        footer={
          <ProgressBar
            size="sm"
            value={dayCompletionPct}
            max={100}
            aria-label={t('page.dayProgress')}
          />
        }
      />
      <StatCard
        label={t('page.pointsToday')}
        icon={Sparkles}
        tone="warning"
        value={`+${formatNumber(profile.today.points)}`}
        trailing={
          <Chip
            size="sm"
            variant="subtle"
            color={profile.today.bonus > 0 ? 'warning' : 'default'}
            label={
              profile.today.bonus > 0
                ? t('page.bonus', { count: profile.today.bonus })
                : t('page.total', { count: profile.stats.points })
            }
          />
        }
        footer={
          <StatHint>
            {t('page.checkIns', { count: profile.today.checkIns })}
          </StatHint>
        }
      />
      <StatCard
        label={t('page.streak')}
        icon={Flame}
        tone="warning"
        value={t('page.days', { count: profile.stats.currentStreak })}
        trailing={
          <Chip
            size="sm"
            variant="subtle"
            color={
              frozen
                ? 'info'
                : profile.today.checkIns > 0
                  ? 'success'
                  : 'warning'
            }
            label={
              frozen
                ? t('page.protectedToday')
                : profile.today.checkIns > 0
                  ? t('page.keptToday')
                  : t('page.checkInOnce')
            }
          />
        }
        footer={
          <StatHint>
            {objectiveCount > 0
              ? t('page.recordWithObjectives', {
                  days: t('page.days', { count: profile.stats.longestStreak }),
                  done: objectiveDoneToday,
                  count: objectiveCount,
                })
              : t('page.record', { days: t('page.days', { count: profile.stats.longestStreak }) })}
          </StatHint>
        }
      />
    </section>
  )
}
