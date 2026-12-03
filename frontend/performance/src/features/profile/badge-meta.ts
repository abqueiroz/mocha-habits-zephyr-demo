// From Mocha Habits (frontend/src/features/profile/badge-meta.ts), without
// the challenge badges.
import {
  Award,
  CheckCheck,
  Flame,
  ListChecks,
  Target,
  type LucideIcon,
} from 'lucide-react'
import { useT } from '@mocha-demo/messages'
import type { BadgeCategory, BadgeId, BadgeTier } from '@mocha-demo/api-types'

/** The order categories are listed in. */
export const BADGE_CATEGORIES: readonly BadgeCategory[] = [
  'streak',
  'checkins',
  'goals',
]

const CATEGORY_ICON: Record<BadgeCategory, LucideIcon> = {
  streak: Flame,
  checkins: CheckCheck,
  goals: Target,
}

/** A few top badges get their own symbol; the rest use their category's. */
const BADGE_ICON: Partial<Record<BadgeId, LucideIcon>> = {
  'checkins-1000': ListChecks,
}

export function badgeIcon(id: string, category: BadgeCategory): LucideIcon {
  return BADGE_ICON[id as BadgeId] ?? CATEGORY_ICON[category] ?? Award
}

/** Keeps an unexpected tier from the API inside the four we draw. */
export function toTier(tier: number): BadgeTier {
  return Math.min(4, Math.max(1, Math.round(tier) || 1)) as BadgeTier
}

/** Text in the tier's color, for a badge title written next to the medal. */
export const TIER_TEXT: Record<BadgeTier, string> = {
  1: 'text-warning-bold',
  2: 'text-content-secondary',
  3: 'text-warning-bold',
  4: 'text-info-bold',
}

/** The words of a badge, from the locale files. The backend only sends ids. */
export function useBadgeText() {
  const t = useT('profile')
  return {
    title: (id: BadgeId): string => t(`badges.items.${id}.title`),
    description: (id: BadgeId): string => t(`badges.items.${id}.description`),
    howTo: (category: BadgeCategory, threshold: number): string =>
      t(`badges.howTo.${category}`, { count: threshold }),
    category: (category: BadgeCategory): string => t(`badges.categories.${category}`),
    tier: (tier: number): string => t(`badges.tiers.${toTier(tier)}`),
  }
}
