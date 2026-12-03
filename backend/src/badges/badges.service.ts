// From Mocha Habits (backend/src/badges/badges.service.ts), without the
// challenge badges.
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { msg } from '@mocha-demo/api-types';
import { count, eq } from 'drizzle-orm';
import { dateIn } from '../common/dates.js';
import { computeStreaks } from '../common/scoring.js';
import { DATABASE } from '../database/database.constants.js';
import type { Database } from '../database/database.types.js';
import { checkIns, goals, streakFreezes, users } from '../database/schema.js';
import type { AuthUser as CurrentUser } from '../auth/auth.types.js';
import {
  type BadgeCategory,
  type BadgeMetric,
  type BadgeMetrics,
  evaluateBadges,
  findBadge,
  isBadgeUnlocked,
  resolveSelectedBadge,
} from './badge-catalog.js';

export interface DisplayedBadge {
  id: string;
  category: BadgeCategory;
  tier: number;
}

@Injectable()
export class BadgesService {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async list(user: CurrentUser) {
    const [selectedBadgeId, metrics] = await Promise.all([
      this.findSelectedBadgeId(user.id),
      this.computeMetrics(user.id, user.timezone),
    ]);
    return this.buildResponse(selectedBadgeId, metrics);
  }

  /** `null` clears the selection; anything else must be a badge the user has. */
  async select(user: CurrentUser, badgeId: string | null) {
    const metrics = await this.computeMetrics(user.id, user.timezone);

    if (badgeId !== null) {
      if (!findBadge(badgeId)) {
        throw new BadRequestException(msg('badge.unknown'));
      }
      if (!isBadgeUnlocked(badgeId, metrics)) {
        throw new BadRequestException(msg('badge.locked'));
      }
    }

    const [updated] = await this.db
      .update(users)
      .set({ selectedBadgeId: badgeId })
      .where(eq(users.id, user.id))
      .returning({ id: users.id });

    if (!updated) throw new NotFoundException(msg('person.notFound'));

    return this.buildResponse(badgeId, metrics);
  }

  /**
   * The badge a profile shows: the owner's choice, while it is still a known
   * badge they have. Metrics are only computed when there is a choice.
   */
  async findDisplayedBadge(
    userId: string,
    timezone: string,
    selectedBadgeId: string | null,
  ): Promise<DisplayedBadge | null> {
    const badge = selectedBadgeId ? findBadge(selectedBadgeId) : undefined;
    if (!badge) return null;

    // Every profile view asks: only the metric this badge depends on (one or
    // two queries), not all of them.
    const value = await this.metricQueries[badge.metric](userId, dateIn(timezone));
    return value >= badge.threshold
      ? { id: badge.id, category: badge.category, tier: badge.tier }
      : null;
  }

  /**
   * Badges count everything the user did, private goals included: a badge
   * only says a threshold was reached, never what was done.
   */
  async computeMetrics(userId: string, timezone: string): Promise<BadgeMetrics> {
    const today = dateIn(timezone);
    const [longestStreak, checkInCount, goalsCreated] = await Promise.all([
      this.metricQueries.longestStreak(userId, today),
      this.metricQueries.checkIns(userId, today),
      this.metricQueries.goalsCreated(userId, today),
    ]);

    return { longestStreak, checkIns: checkInCount, goalsCreated };
  }

  private readonly metricQueries: Record<
    BadgeMetric,
    (userId: string, today: string) => Promise<number>
  > = {
    longestStreak: async (userId, today) => {
      const [dayRows, freezeRows] = await Promise.all([
        this.db
          .selectDistinct({ date: checkIns.date })
          .from(checkIns)
          .where(eq(checkIns.userId, userId)),
        this.db
          .select({ date: streakFreezes.date })
          .from(streakFreezes)
          .where(eq(streakFreezes.userId, userId)),
      ]);
      return computeStreaks(
        dayRows.map(({ date }) => date),
        today,
        freezeRows.map(({ date }) => date),
      ).longest;
    },
    checkIns: async (userId) => {
      const [row] = await this.db
        .select({ value: count() })
        .from(checkIns)
        .where(eq(checkIns.userId, userId));
      return row?.value ?? 0;
    },
    goalsCreated: async (userId) => {
      const [row] = await this.db
        .select({ value: count() })
        .from(goals)
        .where(eq(goals.userId, userId));
      return row?.value ?? 0;
    },
  };

  private async findSelectedBadgeId(userId: string) {
    const [row] = await this.db
      .select({ selectedBadgeId: users.selectedBadgeId })
      .from(users)
      .where(eq(users.id, userId));

    if (!row) throw new NotFoundException(msg('person.notFound'));
    return row.selectedBadgeId;
  }

  private buildResponse(selectedBadgeId: string | null, metrics: BadgeMetrics) {
    return {
      selectedBadgeId: resolveSelectedBadge(selectedBadgeId, metrics)?.id ?? null,
      badges: evaluateBadges(metrics),
    };
  }
}
