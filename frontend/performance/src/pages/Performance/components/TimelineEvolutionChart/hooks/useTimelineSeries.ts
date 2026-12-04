import { useMemo } from 'react'
import { LOCALE, formatDay, formatMonth, parseDate } from '@mocha-demo/messages'
import type { Profile } from '@mocha-demo/api-types'
import { addDaysIso } from '../../../utils/dates'

export type TimelineRange = '14d' | '30d' | 'months'

export interface TimelinePoint {
  key: string
  label: string
  shortLabel: string
  count: number
  bonus: number
  points: number
}

/**
 * The chart's bars: one per day over the last 14 or 30 days, or one per
 * month over the last 12, with the period's totals.
 */
export function useTimelineSeries(profile: Profile, rangeMode: TimelineRange) {
  const contributionMap = useMemo(
    () => new Map(profile.contributions.map((item) => [item.date, item])),
    [profile.contributions],
  )

  const dailySeries = useMemo(() => {
    const daysCount = rangeMode === '14d' ? 14 : 30
    const result: TimelinePoint[] = []

    for (let i = daysCount - 1; i >= 0; i--) {
      const iso = addDaysIso(profile.today.date, -i)
      const found = contributionMap.get(iso)
      result.push({
        key: iso,
        label: formatDay(iso),
        // 15/11 in Portuguese, 11/15 in English.
        shortLabel: new Intl.DateTimeFormat(LOCALE, {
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

  const monthlySeries = useMemo<TimelinePoint[]>(() => {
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

  return {
    series,
    maxPoints: Math.max(...series.map((s) => s.points), 20),
    totalPoints: series.reduce((sum, s) => sum + s.points, 0),
    totalCheckIns: series.reduce((sum, s) => sum + s.count, 0),
    totalBonus: series.reduce((sum, s) => sum + s.bonus, 0),
  }
}
