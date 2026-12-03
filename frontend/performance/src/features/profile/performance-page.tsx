import { useMemo, useState } from 'react'
import {
  Chip,
  ProgressBar,
  SegmentButton,
  Typography,
} from '@mocha/design-system'
import {
  Award,
  Calendar,
  Flame,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react'
import { currentLanguage } from '@mocha-demo/i18n'
import {
  formatDay,
  formatMonth,
  formatNumber,
  frequencyLabel,
  parseDate,
  weekdayNames,
} from '@mocha-demo/i18n'
import type { Contribution, Goal, Profile } from '@mocha-demo/api-types'
import { useT } from '@mocha-demo/i18n'

interface StreakPeriod {
  start: string
  end: string
  days: number
  checkIns: number
  points: number
  isCurrent: boolean
}

function addDaysIso(iso: string, offset: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d + offset))
  return date.toISOString().slice(0, 10)
}

function computeStreakPeriods(
  contributions: Contribution[],
  todayIso: string,
): StreakPeriod[] {
  const active = [...contributions]
    .filter((c) => c.count > 0)
    .sort((a, b) => a.date.localeCompare(b.date))

  if (active.length === 0) return []

  const streaks: StreakPeriod[] = []
  let current: StreakPeriod = {
    start: active[0].date,
    end: active[0].date,
    days: 1,
    checkIns: active[0].count,
    points: active[0].points,
    isCurrent: false,
  }

  for (let i = 1; i < active.length; i++) {
    const entry = active[i]
    const expectedNext = addDaysIso(current.end, 1)
    if (entry.date === expectedNext) {
      current.end = entry.date
      current.days += 1
      current.checkIns += entry.count
      current.points += entry.points
    } else {
      streaks.push(current)
      current = {
        start: entry.date,
        end: entry.date,
        days: 1,
        checkIns: entry.count,
        points: entry.points,
        isCurrent: false,
      }
    }
  }
  streaks.push(current)

  const yesterdayIso = addDaysIso(todayIso, -1)
  for (const s of streaks) {
    if (s.end === todayIso || s.end === yesterdayIso) {
      s.isCurrent = true
    }
  }

  return streaks.sort((a, b) => b.days - a.days || b.end.localeCompare(a.end))
}

function PerformanceSummaryKpis({ profile }: { profile: Profile }) {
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

function TimelineEvolutionChart({ profile }: { profile: Profile }) {
  const [rangeMode, setRangeMode] = useState<'14d' | '30d' | 'months'>('14d')
  const t = useT('profile')

  const contributionMap = useMemo(() => {
    const map = new Map<string, Contribution>()
    for (const item of profile.contributions) {
      map.set(item.date, item)
    }
    return map
  }, [profile.contributions])

  const dailySeries = useMemo(() => {
    const daysCount = rangeMode === '14d' ? 14 : 30
    const result: Array<{
      key: string
      label: string
      shortLabel: string
      count: number
      bonus: number
      points: number
    }> = []

    for (let i = daysCount - 1; i >= 0; i--) {
      const iso = addDaysIso(profile.today.date, -i)
      const found = contributionMap.get(iso)
      result.push({
        key: iso,
        label: formatDay(iso),
        // 15/11 in Portuguese, 11/15 in English.
        shortLabel: new Intl.DateTimeFormat(currentLanguage(), {
          day: '2-digit',
          month: '2-digit',
        }).format(parseDate(iso)),
        count: found?.count ?? 0,
        bonus: found?.bonus ?? 0,
        points: found?.points ?? 0,
      })
    }
    return result
  }, [contributionMap, profile.today.date, rangeMode])

  const monthlySeries = useMemo(() => {
    const byMonth = new Map<
      string,
      { count: number; bonus: number; points: number }
    >()
    for (const item of profile.contributions) {
      const monthKey = item.date.slice(0, 7)
      const prev = byMonth.get(monthKey) ?? { count: 0, bonus: 0, points: 0 }
      prev.count += item.count
      prev.bonus += item.bonus
      prev.points += item.points
      byMonth.set(monthKey, prev)
    }

    return [...byMonth.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([monthKey, stats]) => ({
        key: monthKey,
        label: formatMonth(monthKey),
        shortLabel: formatMonth(monthKey).slice(0, 3),
        ...stats,
      }))
  }, [profile.contributions])

  const series = rangeMode === 'months' ? monthlySeries : dailySeries
  const maxPoints = Math.max(...series.map((s) => s.points), 20)
  const totalPeriodPoints = series.reduce((sum, s) => sum + s.points, 0)
  const totalPeriodCheckIns = series.reduce((sum, s) => sum + s.count, 0)
  const totalPeriodBonus = series.reduce((sum, s) => sum + s.bonus, 0)

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-outline-1 bg-surface-1 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Typography as="h2" variant="h3">
            {t('performance.timeline')}
          </Typography>
          <Typography as="p" variant="caption" color="secondary">
            {t('performance.timelineSummary', {
              checkIns: t('performance.checkIns', { count: totalPeriodCheckIns }),
              points: totalPeriodPoints,
              bonus:
                totalPeriodBonus > 0
                  ? t('performance.includingBonus', { count: totalPeriodBonus })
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
          onChange={(val) => setRangeMode(val as '14d' | '30d' | 'months')}
        />
      </div>

      <div className="flex flex-col gap-2 pt-2">
        <div
          className="grid h-48 items-end gap-1.5 border-b border-outline-1 pb-2 pt-6"
          style={{
            gridTemplateColumns: `repeat(${Math.max(1, series.length)}, minmax(0, 1fr))`,
          }}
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

        <div
          className="grid gap-1 text-center"
          style={{
            gridTemplateColumns: `repeat(${Math.max(1, series.length)}, minmax(0, 1fr))`,
          }}
        >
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

function StreakRecordsSection({ profile }: { profile: Profile }) {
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
            {streaks.slice(0, 4).map((streak, idx) => (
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

function WeekdayConsistencyChart({ profile }: { profile: Profile }) {
  const t = useT('profile')
  const weekdayStats = useMemo(() => {
    const counts = [0, 0, 0, 0, 0, 0, 0]
    const activeDays = [0, 0, 0, 0, 0, 0, 0]

    for (const item of profile.contributions) {
      if (item.count <= 0) continue
      const [y, m, d] = item.date.split('-').map(Number)
      const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
      counts[weekday] += item.count
      activeDays[weekday] += 1
    }

    const maxCount = Math.max(...counts, 1)
    let bestWeekday = 0
    for (let i = 1; i < 7; i++) {
      if (counts[i] > counts[bestWeekday]) bestWeekday = i
    }

    const names = weekdayNames()
    return {
      items: names.map((label, idx) => ({
        weekday: idx,
        label,
        count: counts[idx],
        activeDays: activeDays[idx],
        pct: Math.round((counts[idx] / maxCount) * 100),
      })),
      bestDayLabel: counts[bestWeekday] > 0 ? names[bestWeekday] : null,
    }
  }, [profile.contributions])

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

function ObjectivePerformanceSection({ goals }: { goals: Goal[] }) {
  const objectiveGoals = goals.filter((goal) => goal.objective !== null)
  const t = useT('profile')
  if (objectiveGoals.length === 0) return null

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-outline-1 bg-surface-1 p-5">
      <div>
        <div className="flex items-center gap-2">
          <Target className="size-5 text-primary-main" aria-hidden />
          <Typography as="h2" variant="h3">
            {t('performance.objectives')}
          </Typography>
        </div>
        <Typography as="p" variant="caption" color="secondary" className="mt-0.5">
          {t('performance.objectivesHint')}
        </Typography>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {objectiveGoals.map((goal) => {
          const obj = goal.objective!
          const unit = obj.unit ? ` ${obj.unit}` : ''
          const pct = Math.min(
            100,
            Math.round((obj.completed / Math.max(1, obj.total)) * 100),
          )
          const recalibrated = obj.currentPace !== obj.pace && obj.remaining > 0

          return (
            <div
              key={goal.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-outline-1 bg-surface-2/30 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Typography as="h3" variant="body-1" weight="semibold" className="truncate">
                    {goal.title}
                  </Typography>
                  <Typography as="p" variant="caption" color="secondary">
                    {frequencyLabel(goal.period, goal.target)}
                  </Typography>
                </div>
                <Chip
                  size="sm"
                  variant="subtle"
                  color={obj.remaining === 0 ? 'success' : recalibrated ? 'info' : 'default'}
                  label={
                    obj.remaining === 0
                      ? t('performance.objectiveDone')
                      : recalibrated
                        ? t('performance.recalibrated', {
                            amount: `${formatNumber(obj.currentPace)}${unit}`,
                          })
                        : t('performance.pace', { amount: `${formatNumber(obj.pace)}${unit}` })
                  }
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between text-xs tabular-nums">
                  <span className="font-semibold text-primary-main">
                    {t('performance.pctDone', { pct })}
                  </span>
                  <span className="text-content-secondary">
                    {formatNumber(obj.completed)} / {formatNumber(obj.total)}
                    {unit}
                  </span>
                </div>
                <ProgressBar
                  size="sm"
                  value={Math.min(obj.completed, obj.total)}
                  max={obj.total}
                  aria-label={t('performance.progressOf', { title: goal.title })}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-lg bg-surface-1 p-2.5 text-center text-xs tabular-nums">
                <div>
                  <Typography as="p" variant="caption" color="secondary">
                    {t('performance.initialPace')}
                  </Typography>
                  <Typography as="p" variant="caption" weight="semibold">
                    {formatNumber(obj.pace)}
                    {unit}
                  </Typography>
                </div>
                <div>
                  <Typography as="p" variant="caption" color="secondary">
                    {t('performance.currentPace')}
                  </Typography>
                  <Typography as="p" variant="caption" weight="semibold">
                    {formatNumber(obj.currentPace)}
                    {unit}
                  </Typography>
                </div>
                <div>
                  <Typography as="p" variant="caption" color="secondary">
                    {t('performance.sessionsLeft')}
                  </Typography>
                  <Typography as="p" variant="caption" weight="semibold">
                    {formatNumber(obj.remainingCheckIns)}
                  </Typography>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

import { PageHeader } from '@mocha-demo/ui'
import { StatCard, StatHint } from '@mocha-demo/ui'
import { useSessionUser } from '@mocha-demo/api-client'
import { ProfileView } from './profile-view'

export function PerformancePage() {
  const { publicId } = useSessionUser()
  const t = useT('profile')

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('performance.title')}
        className="pb-3"
        description={t('performance.description')}
      />
      <ProfileView
        publicId={publicId}
        renderTop={(profile) => <PerformanceSummaryKpis profile={profile} />}
        renderGoals={(profile) => (
          <div className="flex flex-col gap-6">
            <TimelineEvolutionChart profile={profile} />
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <StreakRecordsSection profile={profile} />
              <WeekdayConsistencyChart profile={profile} />
            </div>
            <ObjectivePerformanceSection goals={profile.goals} />
          </div>
        )}
      />
    </div>
  )
}

