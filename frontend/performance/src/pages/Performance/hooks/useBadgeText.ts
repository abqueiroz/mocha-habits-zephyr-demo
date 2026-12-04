import { useT } from '@mocha-demo/messages'
import type { BadgeCategory, BadgeId } from '@mocha-demo/api-types'
import { toTier } from '../utils/badges'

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
