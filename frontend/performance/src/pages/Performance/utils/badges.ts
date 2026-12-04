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
import type { BadgeCategory, BadgeId, BadgeTier } from '@mocha-demo/api-types'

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
