import type { BadgeCategory, BadgeTier } from '@mocha-demo/api-types'

/** The order badge categories are listed in. */
export const BADGE_CATEGORIES: readonly BadgeCategory[] = [
  'streak',
  'checkins',
  'goals',
]

/** Text in the tier's color, for a badge title written next to the medal. */
export const TIER_TEXT: Record<BadgeTier, string> = {
  1: 'text-warning-bold',
  2: 'text-content-secondary',
  3: 'text-warning-bold',
  4: 'text-info-bold',
}
