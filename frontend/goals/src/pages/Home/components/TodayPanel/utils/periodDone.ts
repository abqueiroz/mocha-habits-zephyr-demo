import type { Goal } from '@mocha-demo/api-types'

/** The period's target was met on another day, so there is nothing left to check in. */
export const periodDone = (goal: Goal) => goal.progress.completed && !goal.doneToday
