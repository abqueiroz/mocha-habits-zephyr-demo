import type { Period, Visibility } from './schemas.js'

/*
 * Response bodies. Dates are `YYYY-MM-DD` in the owner's timezone; instants
 * are ISO strings. Scores are never stored: the API computes them from
 * check-ins on every read, so a change of bonus tiers applies to past days.
 */

export interface Me {
  name: string
  timezone: string
  /** Today in the owner's timezone. */
  today: string
}

export interface BonusTier {
  checkIns: number
  bonus: number
}

export interface DaySummary {
  date: string
  checkIns: number
  bonus: number
  points: number
  /** The next bonus the day can still reach, or null at the top tier. */
  nextTier: BonusTier | null
}

export interface Stats {
  points: number
  checkIns: number
  currentStreak: number
  longestStreak: number
}

export interface GoalView {
  id: string
  title: string
  description: string
  period: Period
  /** Days per period: 1 for daily goals. */
  target: number
  visibility: Visibility
  startDate: string
  endDate: string | null
  archivedAt: string | null
  /** Check-ins in the current period (day, week from Sunday, or month). */
  progress: { count: number; target: number; completed: boolean }
  doneToday: boolean
  todayNote: string
  /** False when archived, not started yet or past its end date. */
  canCheckIn: boolean
}

export interface HomeView {
  today: DaySummary
  stats: Stats
  bonusTiers: readonly BonusTier[]
  /** Goals that can be checked today. */
  goals: GoalView[]
}

export interface CheckInResult {
  goal: GoalView
  today: DaySummary
}

export interface ContributionDay {
  date: string
  count: number
  points: number
  /** Each goal by its index in `PerformanceView.contributionGoals`, so titles travel once. */
  goals: Array<{ goal: number; note?: string }>
}

export interface PerformanceView {
  /** null: the last 12 months, aligned to start on a Sunday. */
  year: number | null
  range: { from: string; to: string }
  /** Years with possible activity, newest first. */
  years: number[]
  contributions: ContributionDay[]
  contributionGoals: Array<{ id: string; title: string }>
  /** Totals over the range (the streaks look at all history). */
  stats: Stats & {
    activeDays: number
    bestDay: { date: string; count: number } | null
  }
  /** Check-ins in the range per weekday, 0 = Sunday. */
  weekdays: number[]
}
