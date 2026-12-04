import { useMemo } from 'react'
import { weekdayNames } from '@mocha-demo/messages'
import type { Contribution } from '@mocha-demo/api-types'

/** Check-ins per weekday (Sunday first), and the strongest weekday if any. */
export function useWeekdayStats(contributions: Contribution[]) {
  return useMemo(() => {
    const counts = [0, 0, 0, 0, 0, 0, 0]
    const activeDays = [0, 0, 0, 0, 0, 0, 0]

    for (const item of contributions) {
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
  }, [contributions])
}
