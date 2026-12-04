import type { Period, Visibility } from '@mocha-demo/api-types'

export type GoalsView = 'active' | 'archived'
export type PeriodFilter = Period | 'all'
export type StatusFilter = 'all' | 'done_today' | 'pending'
export type TypeFilter = 'all' | 'objective' | 'regular'
export type VisibilityFilter = 'all' | Visibility

/** Which goal's progress dialog is open, and for which day (yesterday) if not today. */
export interface AdvancingState {
  id: string
  date?: string
}
