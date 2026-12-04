import type { Contribution } from '@mocha-demo/api-types'
import { addDaysIso } from './dates'

export interface StreakPeriod {
  start: string
  end: string
  days: number
  checkIns: number
  points: number
  isCurrent: boolean
}

/**
 * The runs of consecutive days with a check-in, longest first. A run ending
 * today or yesterday is still going.
 */
export function computeStreakPeriods(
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
