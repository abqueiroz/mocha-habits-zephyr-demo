import { useMemo } from 'react'
import { Chip, ProgressBar, Typography } from '@mocha/design-system'
import { Award, Flame } from 'lucide-react'
import { formatDay, useT } from '@mocha-demo/messages'
import type { Profile } from '@mocha-demo/api-types'
import { computeStreakPeriods } from '../utils/computeStreakPeriods'

const TOP_STREAKS = 4

/** The current streak against the record, and the longest streaks. */
export function StreakRecordsSection({ profile }: { profile: Profile }) {
  const streaks = useMemo(
    () => computeStreakPeriods(profile.contributions, profile.today.date),
    [profile.contributions, profile.today.date],
  )

  const { currentStreak, longestStreak } = profile.stats
  const streakRatio =
    longestStreak > 0
      ? Math.min(100, Math.round((currentStreak / longestStreak) * 100))
      : 0
  const isAtRecord = currentStreak > 0 && currentStreak >= longestStreak
  const t = useT('profile')

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-outline-1 bg-surface-1 p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Flame className="size-5 text-warning-bold" aria-hidden />
            <Typography as="h2" variant="h3">
              {t('performance.streaks')}
            </Typography>
          </div>
          <Typography as="p" variant="caption" color="secondary" className="mt-0.5">
            {t('performance.streaksHint')}
          </Typography>
        </div>
        {isAtRecord && (
          <Chip
            size="sm"
            variant="subtle"
            color="warning"
            label={t('performance.atRecord')}
            icon={<Award className="size-3.5" aria-hidden />}
          />
        )}
      </div>

      <div className="rounded-xl bg-surface-2/60 p-4">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <Typography as="span" variant="body-2" weight="medium">
            {t('performance.currentStreak', { count: currentStreak })}
          </Typography>
          <Typography as="span" variant="caption" color="secondary" className="tabular-nums">
            {t('performance.record', { count: longestStreak, pct: streakRatio })}
          </Typography>
        </div>
        <ProgressBar
          size="md"
          value={currentStreak}
          max={Math.max(1, longestStreak)}
          aria-label={t('performance.recordProgress')}
        />
      </div>

      {streaks.length > 0 ? (
        <div className="flex flex-col gap-2">
          <Typography as="h3" variant="caption" weight="semibold" color="secondary">
            {t('performance.topStreaks')}
          </Typography>
          <ul className="flex flex-col gap-2">
            {streaks.slice(0, TOP_STREAKS).map((streak, idx) => (
              <li
                key={`${streak.start}-${streak.end}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-outline-1 px-3.5 py-2.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold tabular-nums ${idx === 0
                        ? 'bg-warning-subtle text-warning-bold'
                        : 'bg-surface-3 text-content-secondary'
                      }`}
                  >
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Typography as="span" variant="body-2" weight="semibold">
                        {t('performance.streakDays', { count: streak.days })}
                      </Typography>
                      {streak.isCurrent && (
                        <Chip
                          size="sm"
                          variant="subtle"
                          color="success"
                          label={t('performance.inProgress')}
                        />
                      )}
                    </div>
                    <Typography as="p" variant="caption" color="secondary">
                      {streak.start === streak.end
                        ? formatDay(streak.start)
                        : t('performance.dateRange', {
                            from: formatDay(streak.start),
                            to: formatDay(streak.end),
                          })}
                    </Typography>
                  </div>
                </div>
                <div className="text-right tabular-nums">
                  <Typography as="p" variant="body-2" weight="semibold" color="success">
                    {t('performance.points', { count: streak.points })}
                  </Typography>
                  <Typography as="p" variant="caption" color="secondary">
                    {t('performance.checkIns', { count: streak.checkIns })}
                  </Typography>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <Typography as="p" variant="body-2" color="secondary">
          {t('performance.noStreaks')}
        </Typography>
      )}
    </section>
  )
}
