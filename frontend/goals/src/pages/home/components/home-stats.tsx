import { ProgressBar } from '@mocha/design-system'
import type { HomeView } from '@mocha-demo/api-types'
import { common, formatNumber } from '@mocha-demo/i18n'
import { StatCard, StatHint } from '@mocha-demo/ui'
import { CircleCheck, Coins, Flame, Sprout } from 'lucide-react'
import { goalsText } from '../../../i18n'

const POINTS_PER_CHECK_IN = 10

/** The day's score for a number of check-ins, with the tiers the API sent. */
function scoreDay(checkIns: number, tiers: HomeView['bonusTiers']) {
  const bonus = tiers.reduce((sum, tier) => (checkIns >= tier.checkIns ? tier.bonus : sum), 0)
  return {
    points: checkIns * POINTS_PER_CHECK_IN + bonus,
    nextTier: tiers.find((tier) => tier.checkIns > checkIns) ?? null,
    previousTier: [...tiers].reverse().find((tier) => tier.checkIns <= checkIns) ?? null,
  }
}

/**
 * The four numbers at the top of Home. `checkInsToday` already includes taps
 * not yet sent, so the score moves with the checkbox (the API computes the
 * real one; the tiers come from it, so the two never disagree for long).
 */
export function HomeStats({ home, checkInsToday, doneCount }: { home: HomeView; checkInsToday: number; doneCount: number }) {
  const t = goalsText.useT()
  const tc = common.useT()
  const today = scoreDay(checkInsToday, home.bonusTiers)
  const tierStart = today.previousTier?.checkIns ?? 0

  return (
    <div className="gl:grid gl:grid-cols-2 gl:gap-3 gl:lg:grid-cols-4">
      <StatCard
        label={t('home.stats.todayPoints')}
        icon={Coins}
        tone="warning"
        value={formatNumber(today.points)}
        footer={
          today.nextTier ? (
            <div className="gl:flex gl:flex-col gl:gap-1.5">
              <ProgressBar
                value={checkInsToday - tierStart}
                max={today.nextTier.checkIns - tierStart}
                size="sm"
                aria-label={t('home.bonus.progress')}
              />
              <StatHint wrap>
                {t('home.bonus.next', { count: today.nextTier.checkIns - checkInsToday, bonus: today.nextTier.bonus })}
              </StatHint>
            </div>
          ) : (
            <StatHint>{t('home.bonus.max')}</StatHint>
          )
        }
      />
      <StatCard
        label={t('home.stats.streak')}
        icon={Flame}
        tone="warning"
        value={tc('days', { count: home.stats.currentStreak })}
        footer={<StatHint>{t('home.stats.record', { count: home.stats.longestStreak })}</StatHint>}
      />
      <StatCard
        label={t('home.stats.doneToday')}
        icon={CircleCheck}
        tone="success"
        value={`${doneCount}/${home.goals.length}`}
        footer={<ProgressBar value={doneCount} max={Math.max(home.goals.length, 1)} size="sm" aria-label={t('home.stats.doneToday')} />}
      />
      <StatCard
        label={t('home.stats.totalPoints')}
        icon={Sprout}
        tone="primary"
        value={formatNumber(home.stats.points + (today.points - home.today.points))}
        footer={
          <StatHint>{t('home.stats.totalCheckIns', { count: home.stats.checkIns + (checkInsToday - home.today.checkIns) })}</StatHint>
        }
      />
    </div>
  )
}
