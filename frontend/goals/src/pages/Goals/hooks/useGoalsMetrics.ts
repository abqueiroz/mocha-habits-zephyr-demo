import { useMemo } from 'react'
import type { Goal } from '@mocha-demo/api-types'

export interface GoalsMetrics {
  total: number
  checkInableCount: number
  doneToday: number
  pending: number
  withObjective: number
  recalibrated: number
  /** Share of today's check-inable goals already done, 0–100. */
  rate: number
}

/** The numbers on the metric cards, for the goals in view. */
export function useGoalsMetrics(goals: Goal[]): GoalsMetrics {
  return useMemo(() => {
    const checkInable = goals.filter((g) => g.canCheckIn)
    const doneToday = checkInable.filter((g) => g.doneToday).length
    const pending = checkInable.filter(
      (g) => !g.doneToday && !g.progress.completed,
    ).length
    const withObjective = goals.filter((g) => Boolean(g.objective)).length
    const recalibrated = goals.filter(
      (g) =>
        g.objective &&
        g.objective.remaining > 0 &&
        g.objective.currentPace !== g.objective.pace,
    ).length
    const rate =
      checkInable.length > 0
        ? Math.round((doneToday / checkInable.length) * 100)
        : 0

    return {
      total: goals.length,
      checkInableCount: checkInable.length,
      doneToday,
      pending,
      withObjective,
      recalibrated,
      rate,
    }
  }, [goals])
}
