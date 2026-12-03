// From Mocha Habits (backend/src/badges/badge-catalog.ts), without the
// challenge badges: this demo has no challenges.
/**
 * Badges a user can earn and show next to their avatar.
 *
 * The API owns ids and thresholds; the UI owns every word and icon, keyed by
 * the badge id (see `frontend/src/locales/<language>/profile.json`).
 */
export type BadgeCategory = 'streak' | 'checkins' | 'goals';

export type BadgeMetric = 'longestStreak' | 'checkIns' | 'goalsCreated';

export type BadgeMetrics = Record<BadgeMetric, number>;

export interface BadgeDefinition {
  id: string;
  category: BadgeCategory;
  tier: number;
  metric: BadgeMetric;
  threshold: number;
}

const tiers = (
  category: BadgeCategory,
  metric: BadgeMetric,
  prefix: string,
  thresholds: readonly number[],
) =>
  thresholds.map((threshold, index): BadgeDefinition => ({
    id: `${prefix}-${threshold}`,
    category,
    tier: index + 1,
    metric,
    threshold,
  }));

export const BADGE_CATALOG: readonly BadgeDefinition[] = [
  ...tiers('streak', 'longestStreak', 'streak', [7, 30, 100, 365]),
  ...tiers('checkins', 'checkIns', 'checkins', [50, 250, 1000]),
  ...tiers('goals', 'goalsCreated', 'goals', [5, 15, 40]),
];

const BADGES_BY_ID = new Map(BADGE_CATALOG.map((badge) => [badge.id, badge]));

export function findBadge(id: string): BadgeDefinition | undefined {
  return BADGES_BY_ID.get(id);
}

export interface BadgeStatus extends BadgeDefinition {
  /** The raw metric value, not capped at the threshold. */
  progress: number;
  unlocked: boolean;
}

export function evaluateBadges(metrics: BadgeMetrics): BadgeStatus[] {
  return BADGE_CATALOG.map((badge) => {
    const progress = metrics[badge.metric];
    return { ...badge, progress, unlocked: progress >= badge.threshold };
  });
}

export function isBadgeUnlocked(id: string, metrics: BadgeMetrics): boolean {
  const badge = findBadge(id);
  return Boolean(badge && metrics[badge.metric] >= badge.threshold);
}

/**
 * The stored selection, only while it still names a known badge the user has:
 * a badge removed from the catalog, or one lost (e.g. goals deleted), is
 * no longer shown.
 */
export function resolveSelectedBadge(
  selectedBadgeId: string | null,
  metrics: BadgeMetrics,
): BadgeDefinition | null {
  if (!selectedBadgeId || !isBadgeUnlocked(selectedBadgeId, metrics)) {
    return null;
  }
  return findBadge(selectedBadgeId) ?? null;
}
