import type { Period, Visibility } from './schemas.js'

/*
 * Response bodies: Mocha Habits' frontend types (frontend/src/lib/types.ts)
 * for the routes this demo has. Dates are `YYYY-MM-DD` in the owner's
 * timezone; instants are ISO strings. Scores are never stored: the API
 * computes them from check-ins on every read.
 */

export interface SessionUser {
  publicId: string
  name: string
  email: string
  /** IANA name, such as America/Sao_Paulo. "Today" follows it. */
  timezone: string
  avatarUrl?: string | null
}

/**
 * What signing in (login, verify-email) answers: the person, and the session
 * token the app sends back as `Authorization: Bearer <token>`. Mocha keeps it
 * in an httpOnly cookie; here the app and the API live on different sites,
 * where a cookie wouldn't travel.
 */
export interface AuthSession {
  user: SessionUser
  token: string
}

export interface GoalObjective {
  total: number
  unit: string
  pace: number
  currentPace: number
  todayTarget: number
  todayDone: number
  completed: number
  remaining: number
  remainingCheckIns: number
}

export interface Goal {
  id: string
  title: string
  description: string
  period: Period
  target: number
  visibility: Visibility
  startDate: string
  endDate: string | null
  archivedAt?: string | null
  objective: GoalObjective | null
  progress: { count: number; target: number; completed: boolean }
  doneToday: boolean
  doneYesterday?: boolean
  todayNote?: string
  canCheckIn: boolean
  canCheckInYesterday?: boolean
}

export interface BonusTier {
  checkIns: number
  bonus: number
}

export interface DaySummary {
  checkIns: number
  bonus: number
  points: number
  nextTier: BonusTier | null
}

export interface CheckInResult {
  goal: Goal
  today: DaySummary
  bonusEarned?: number
}

/** A goal of the graph, sent once per profile (`Profile.contributionGoals`). */
export interface ContributionGoalInfo {
  id: string
  title: string
  visibility: Visibility
  unit: string
}

/**
 * A goal done on a day: its position in `Profile.contributionGoals`, plus the
 * day's advance and note when there are any.
 */
export interface ContributionEntry {
  goal: number
  amount?: number
  note?: string
}

/** A day's goal with its details joined in, as the day popover shows it. */
export interface ContributionGoal extends ContributionGoalInfo {
  amount: number | null
  note: string
}

export interface Contribution {
  date: string
  count: number
  bonus: number
  points: number
  goals: ContributionEntry[]
}

export interface DateRange {
  from: string
  to: string
}

export interface ActivityGoal {
  id: string
  title: string
  visibility: Visibility
}

export interface ActivityMonth {
  month: string
  checkIns: {
    total: number
    goals: Array<ActivityGoal & { count: number }>
  }
  created: Array<ActivityGoal & { date: string }>
}

export interface StreakShieldsInfo {
  available: number
  max: number
  cost: number
  spentPoints: number
  availablePoints: number
  frozenDates: string[]
}

export type BadgeId =
  | 'streak-7'
  | 'streak-30'
  | 'streak-100'
  | 'streak-365'
  | 'checkins-50'
  | 'checkins-250'
  | 'checkins-1000'
  | 'goals-5'
  | 'goals-15'
  | 'goals-40'

export type BadgeCategory = 'streak' | 'checkins' | 'goals'
export type BadgeTier = 1 | 2 | 3 | 4
export type BadgeMetric = 'longestStreak' | 'checkIns' | 'goalsCreated'

/** One badge of the catalog. The backend owns ids and thresholds; the UI words them. */
export interface BadgeItem {
  id: BadgeId
  category: BadgeCategory
  tier: BadgeTier
  metric: BadgeMetric
  threshold: number
  /** The raw metric value; it can pass the threshold. */
  progress: number
  unlocked: boolean
}

export interface BadgesResponse {
  /** Null when nothing is chosen, or the chosen one is no longer unlocked. */
  selectedBadgeId: BadgeId | null
  badges: BadgeItem[]
}

/** The badge a person chose to show next to their avatar. */
export interface ProfileBadge {
  id: BadgeId
  category: BadgeCategory
  tier: number
}

export interface Profile {
  user: {
    publicId: string
    name: string
    avatarUrl?: string | null
    joinedAt: string
  }
  isOwner: boolean
  /** The owner's featured badge. */
  badge?: ProfileBadge | null
  streakShields?: StreakShieldsInfo
  today: DaySummary & { date: string }
  stats: {
    points: number
    bonusPoints: number
    /** Daily login bonus total. */
    loginPoints?: number
    checkIns: number
    currentStreak: number
    longestStreak: number
  }
  bonusTiers: BonusTier[]
  /** The year in `range`, or `null` for the last 12 months. */
  year: number | null
  range: DateRange
  years: number[]
  contributions: Contribution[]
  /** The goals that `contributions[].goals` point to. */
  contributionGoals: ContributionGoalInfo[]
  activity: ActivityMonth[]
  goals: Goal[]
}

/**
 * The profile as the Home page reads it (`GET /profiles/:id?view=home`):
 * no graph, activity or badge.
 */
export type HomeProfile = Pick<
  Profile,
  'user' | 'isOwner' | 'streakShields' | 'today' | 'stats' | 'bonusTiers' | 'goals'
>

export interface DailyLoginResult {
  date: string
  awarded: boolean
  points: number
}
