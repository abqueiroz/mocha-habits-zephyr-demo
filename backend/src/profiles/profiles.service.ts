// From Mocha Habits (backend/src/profiles/profiles.service.ts), without
// following people: no follow counts, no following list.
import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { msg, type DailyLoginResult } from '@mocha-demo/api-types';
import { and, asc, count, eq, gt, gte, isNull, lt, lte, or, sql } from 'drizzle-orm';
import { BadgesService } from '../badges/badges.service.js';
import { addDays, dateIn, dayOfWeek } from '../common/dates.js';
import {
  BONUS_TIERS,
  computeStreaks,
  DAILY_LOGIN_POINTS,
  dayBonus,
  dayPoints,
  MAX_STREAK_SHIELDS,
  STREAK_SHIELD_COST,
} from '../common/scoring.js';
import { DATABASE } from '../database/database.constants.js';
import type { Database } from '../database/database.types.js';
import { checkIns, goalProgress, goals, streakFreezes, users } from '../database/schema.js';
import { GoalsService } from '../goals/goals.service.js';
import type { AuthUser as CurrentUser } from '../auth/auth.types.js';

const WEEKS_IN_GRAPH = 52;

/**
 * `full`: everything a profile page shows. `home`: only what the Home page
 * reads (today, stats, shields, goals), skipping the graph, the activity
 * and the badge: about half the queries and a fraction of
 * the size, for the screen that is opened and refreshed the most.
 */
export type ProfileView = 'full' | 'home';

@Injectable()
export class ProfilesService {
  constructor(
    @Inject(DATABASE) private readonly db: Database,
    private readonly goals: GoalsService,
    private readonly badges: BadgesService,
  ) {}

  /**
   * Everything here is computed from `visibleGoals`: a visitor's numbers come
   * from public goals alone, so totals never reveal private activity.
   */
  async get(
    viewer: CurrentUser,
    publicId: string,
    year?: number,
    view: ProfileView = 'full',
  ) {
    const full = view === 'full';
    const [owner] = await this.db
      .select({
        id: users.id,
        publicId: users.publicId,
        name: users.name,
        timezone: users.timezone,
        streakShields: users.streakShields,
        spentPoints: users.spentPoints,
        loginPoints: users.loginPoints,
        selectedBadgeId: users.selectedBadgeId,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.publicId, publicId.toUpperCase()));

    if (!owner) throw new NotFoundException(msg('person.notFound'));

    const isOwner = owner.id === viewer.id;
    const visibleGoals = and(
      eq(goals.userId, owner.id),
      isOwner ? undefined : eq(goals.visibility, 'public'),
    );
    const today = dateIn(owner.timezone);
    const yesterday = addDays(today, -1);
    const range = this.resolveRange(today, year);

    // Independent reads in one round trip: on a small instance, each extra
    // sequential round to the database is felt by everyone opening a profile.
    // The rest is only read for the full view.
    const [
      days,
      freezeRows,
      ownerGoals,
      contributionGoals,
      badge,
      activity,
    ] = await Promise.all([
      this.db
        .select({ date: checkIns.date, count: count() })
        .from(checkIns)
        .innerJoin(goals, eq(goals.id, checkIns.goalId))
        .where(visibleGoals)
        .groupBy(checkIns.date)
        .orderBy(asc(checkIns.date)),
      this.db
        .select({ date: streakFreezes.date })
        .from(streakFreezes)
        .where(eq(streakFreezes.userId, owner.id))
        .orderBy(asc(streakFreezes.date)),
      this.goals.list(owner, { publicOnly: !isOwner }),
      full
        ? this.db
            .select({
              date: checkIns.date,
              id: goals.id,
              title: goals.title,
              visibility: goals.visibility,
              amount: goalProgress.amount,
              unit: goals.objectiveUnit,
              checkInNote: checkIns.note,
              progressNote: goalProgress.note,
            })
            .from(checkIns)
            .innerJoin(goals, eq(goals.id, checkIns.goalId))
            .leftJoin(
              goalProgress,
              and(
                eq(goalProgress.goalId, checkIns.goalId),
                eq(goalProgress.date, checkIns.date),
              ),
            )
            .where(
              and(
                visibleGoals,
                gte(checkIns.date, range.from),
                lte(checkIns.date, range.to),
              ),
            )
            .orderBy(asc(goals.title))
        : Promise.resolve([]),
      // Shown to visitors too: the owner chose to display it.
      full
        ? this.badges.findDisplayedBadge(
            owner.id,
            owner.timezone,
            owner.selectedBadgeId,
          )
        : Promise.resolve(null),
      full
        ? this.buildActivity(visibleGoals, owner.timezone, range)
        : Promise.resolve([]),
    ]);

    const frozenDates = freezeRows.map(({ date }) => date);
    let currentShields = owner.streakShields;

    // Auto-protect yesterday if the owner missed yesterday, had an active streak before it, and has a shield.
    if (isOwner && currentShields > 0) {
      const activeSet = new Set(days.map(({ date }) => date));
      const frozenSet = new Set(frozenDates);
      const twoDaysAgo = addDays(today, -2);
      if (
        !activeSet.has(yesterday) &&
        !frozenSet.has(yesterday) &&
        activeSet.has(twoDaysAgo)
      ) {
        const consumed = await this.db.transaction(async (tx) => {
          const [inserted] = await tx
            .insert(streakFreezes)
            .values({ userId: owner.id, date: yesterday })
            .onConflictDoNothing()
            .returning({ id: streakFreezes.id });

          if (!inserted) return false;

          await tx
            .update(users)
            .set({
              streakShields: sql`GREATEST(0, ${users.streakShields} - 1)`,
            })
            .where(eq(users.id, owner.id));
          return true;
        });

        if (consumed) {
          frozenDates.push(yesterday);
          frozenDates.sort();
          currentShields = Math.max(0, currentShields - 1);
        }
      }
    }

    const streaks = computeStreaks(
      days.map(({ date }) => date),
      today,
      frozenDates,
    );
    const todayCount = days.find(({ date }) => date === today)?.count ?? 0;
    // Login bonuses are private activity, so only the owner sees them counted.
    const loginPoints = isOwner ? owner.loginPoints : 0;
    const totalPoints =
      days.reduce((sum, day) => sum + dayPoints(day.count), 0) + loginPoints;
    const availablePoints = Math.max(0, totalPoints - owner.spentPoints);

    const summary = {
      user: {
        publicId: owner.publicId,
        name: owner.name,
        joinedAt: owner.createdAt,
      },
      isOwner,
      streakShields: {
        available: currentShields,
        max: MAX_STREAK_SHIELDS,
        cost: STREAK_SHIELD_COST,
        spentPoints: owner.spentPoints,
        availablePoints,
        frozenDates: frozenDates.filter(
          (date) => date >= range.from && date <= range.to,
        ),
      },
      today: { date: today, ...this.goals.summarizeDay(todayCount) },
      stats: {
        points: totalPoints,
        bonusPoints: days.reduce((sum, day) => sum + dayBonus(day.count), 0),
        loginPoints,
        checkIns: days.reduce((sum, day) => sum + day.count, 0),
        currentStreak: streaks.current,
        longestStreak: streaks.longest,
      },
      bonusTiers: BONUS_TIERS,
      goals: ownerGoals,
    };
    if (!full) return summary;

    // Each day lists its goals by position in `goalList`, which carries the
    // title and unit once: repeating them on every day of the year made up
    // most of the profile's size. Empty amount and note are left out.
    const goalList: Array<{
      id: string;
      title: string;
      visibility: 'public' | 'private';
      unit: string;
    }> = [];
    const goalIndex = new Map<string, number>();
    const indexOf = ({
      id,
      title,
      visibility,
      unit,
    }: (typeof contributionGoals)[number]) => {
      let index = goalIndex.get(id);
      if (index === undefined) {
        index = goalList.push({ id, title, visibility, unit }) - 1;
        goalIndex.set(id, index);
      }
      return index;
    };

    const goalsByDate = Map.groupBy(contributionGoals, ({ date }) => date);
    const contributions = days
      .filter(({ date }) => date >= range.from && date <= range.to)
      .map(({ date, count: checkInCount }) => ({
        date,
        count: checkInCount,
        bonus: dayBonus(checkInCount),
        points: dayPoints(checkInCount),
        goals: (goalsByDate.get(date) ?? []).map((row) => ({
          goal: indexOf(row),
          amount: row.amount ?? undefined,
          note: row.progressNote || row.checkInNote || undefined,
        })),
      }));

    return {
      ...summary,
      badge,
      year: year ?? null,
      range,
      years: this.listYears(dateIn(owner.timezone, owner.createdAt), today),
      contributions,
      contributionGoals: goalList,
      activity,
    };
  }

  async buyStreakShield(user: CurrentUser) {
    // The user row stays locked from the balance check to the purchase, so two
    // purchases at once can't both spend the same points.
    await this.db.transaction(async (tx) => {
      const [owner] = await tx
        .select({
          streakShields: users.streakShields,
          spentPoints: users.spentPoints,
          loginPoints: users.loginPoints,
        })
        .from(users)
        .where(eq(users.id, user.id))
        .for('update');

      if (!owner) throw new NotFoundException(msg('person.notFound'));

      if (owner.streakShields >= MAX_STREAK_SHIELDS) {
        throw new BadRequestException(
          msg('shield.limitReached', { max: MAX_STREAK_SHIELDS }),
        );
      }

      const days = await tx
        .select({ date: checkIns.date, count: count() })
        .from(checkIns)
        .where(eq(checkIns.userId, user.id))
        .groupBy(checkIns.date);

      const totalPoints =
        days.reduce((sum, day) => sum + dayPoints(day.count), 0) +
        owner.loginPoints;
      const availablePoints = Math.max(0, totalPoints - owner.spentPoints);

      if (availablePoints < STREAK_SHIELD_COST) {
        throw new BadRequestException(
          msg('shield.insufficientPoints', {
            cost: STREAK_SHIELD_COST,
            balance: availablePoints,
          }),
        );
      }

      await tx
        .update(users)
        .set({
          streakShields: sql`${users.streakShields} + 1`,
          spentPoints: sql`${users.spentPoints} + ${STREAK_SHIELD_COST}`,
        })
        .where(eq(users.id, user.id));
    });

    return this.get(user, user.publicId);
  }

  /**
   * Grants the daily login bonus the first time the user opens the app on a
   * given day (in their timezone). Repeated calls on the same day are no-ops.
   */
  async claimDailyLogin(user: CurrentUser): Promise<DailyLoginResult> {
    const today = dateIn(user.timezone);
    // Single conditional update: concurrent calls on the same day can't
    // both pass the date check, so the bonus is granted at most once.
    const [updated] = await this.db
      .update(users)
      .set({
        loginPoints: sql`${users.loginPoints} + ${DAILY_LOGIN_POINTS}`,
        lastLoginBonusDate: today,
      })
      .where(
        and(
          eq(users.id, user.id),
          or(
            isNull(users.lastLoginBonusDate),
            lt(users.lastLoginBonusDate, today),
          ),
        ),
      )
      .returning({ id: users.id });

    return {
      date: today,
      awarded: Boolean(updated),
      points: updated ? DAILY_LOGIN_POINTS : 0,
    };
  }

  async useStreakShield(user: CurrentUser, date?: string) {
    const today = dateIn(user.timezone);
    const yesterday = addDays(today, -1);
    const targetDate = date ?? today;

    if (targetDate !== today && targetDate !== yesterday) {
      throw new BadRequestException(msg('shield.window'));
    }

    await this.db.transaction(async (tx) => {
      // Spent and checked in one statement, so two uses at once can't share
      // the last shield; a date already protected rolls it back.
      const [spent] = await tx
        .update(users)
        .set({ streakShields: sql`${users.streakShields} - 1` })
        .where(and(eq(users.id, user.id), gt(users.streakShields, 0)))
        .returning({ id: users.id });

      if (!spent) throw new BadRequestException(msg('shield.none'));

      const [inserted] = await tx
        .insert(streakFreezes)
        .values({ userId: user.id, date: targetDate })
        .onConflictDoNothing()
        .returning({ id: streakFreezes.id });

      if (!inserted) {
        throw new BadRequestException(msg('shield.dateAlreadyProtected'));
      }
    });

    return this.get(user, user.publicId);
  }

  private resolveRange(today: string, year?: number) {
    if (year) return { from: `${year}-01-01`, to: `${year}-12-31` };

    return {
      from: addDays(today, -(WEEKS_IN_GRAPH * 7 + dayOfWeek(today))),
      to: today,
    };
  }

  private listYears(firstDay: string, today: string) {
    const first = Number(firstDay.slice(0, 4));
    const last = Number(today.slice(0, 4));

    return Array.from({ length: last - first + 1 }, (_, i) => last - i);
  }

  private async buildActivity(
    visibleGoals: ReturnType<typeof and>,
    timezone: string,
    { from, to }: { from: string; to: string },
  ) {
    const month = sql<string>`to_char(${checkIns.date}, 'YYYY-MM')`;
    const [checkInRows, createdRows] = await Promise.all([
      this.db
        .select({
          month,
          id: goals.id,
          title: goals.title,
          visibility: goals.visibility,
          count: count(),
        })
        .from(checkIns)
        .innerJoin(goals, eq(goals.id, checkIns.goalId))
        .where(
          and(visibleGoals, gte(checkIns.date, from), lte(checkIns.date, to)),
        )
        .groupBy(month, goals.id, goals.title, goals.visibility)
        .orderBy(sql`count(*) desc`),
      this.db
        .select({
          id: goals.id,
          title: goals.title,
          visibility: goals.visibility,
          createdAt: goals.createdAt,
        })
        .from(goals)
        .where(visibleGoals)
        .orderBy(asc(goals.createdAt)),
    ]);

    const months = new Map<
      string,
      {
        month: string;
        checkIns: {
          total: number;
          goals: Omit<(typeof checkInRows)[number], 'month'>[];
        };
        created: Array<{
          id: string;
          title: string;
          visibility: 'public' | 'private';
          date: string;
        }>;
      }
    >();
    const monthEntry = (key: string) => {
      const entry = months.get(key) ?? {
        month: key,
        checkIns: { total: 0, goals: [] },
        created: [],
      };
      months.set(key, entry);
      return entry;
    };

    for (const { month: key, ...goal } of checkInRows) {
      const entry = monthEntry(key);
      entry.checkIns.total += goal.count;
      entry.checkIns.goals.push(goal);
    }

    for (const { createdAt, ...goal } of createdRows) {
      const date = dateIn(timezone, createdAt);
      if (date >= from && date <= to) {
        monthEntry(date.slice(0, 7)).created.push({ ...goal, date });
      }
    }

    return [...months.values()].sort((a, b) => b.month.localeCompare(a.month));
  }
}
