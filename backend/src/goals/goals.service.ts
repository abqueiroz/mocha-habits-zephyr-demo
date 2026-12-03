import { BadRequestException, Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import {
  msg,
  type CheckInInput,
  type CheckInResult,
  type GoalInput,
  type GoalView,
  type GoalsQuery,
  type HomeView,
  type Stats,
} from '@mocha-demo/api-types';
import { and, asc, count, eq, gte, inArray, isNotNull, isNull } from 'drizzle-orm';
import { DATABASE } from '../database/database.constants.js';
import type { Database } from '../database/database.types.js';
import { checkIns, goals, type Goal, type User } from '../database/schema.js';
import { dateIn } from '../domain/dates.js';
import { earliestPeriodStart, isOpen, presentGoal } from '../domain/goals.js';
import { BONUS_TIERS, computeStreaks, dayPoints, summarizeDay } from '../domain/scoring.js';

type Owner = Pick<User, 'id' | 'timezone'>;

/** A 400 shaped like a validation error, so the form shows it under the field. */
const fieldError = (field: string, message: string) =>
  new BadRequestException({
    message: msg('validation.failed'),
    errors: { formErrors: [], fieldErrors: { [field]: [message] } },
  });

@Injectable()
export class GoalsService {
  private readonly logger = new Logger('Goals');

  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async list(owner: Owner, { status }: GoalsQuery = { status: 'active' }): Promise<GoalView[]> {
    const rows = await this.db
      .select()
      .from(goals)
      .where(
        and(
          eq(goals.userId, owner.id),
          status === 'archived' ? isNotNull(goals.archivedAt) : isNull(goals.archivedAt),
        ),
      )
      .orderBy(asc(goals.createdAt));

    return this.present(owner, rows);
  }

  async home(owner: Owner): Promise<HomeView> {
    const today = dateIn(owner.timezone);
    const [active, days] = await Promise.all([this.list(owner), this.dailyCounts(owner.id)]);
    const todayCount = days.find(({ date }) => date === today)?.count ?? 0;

    return {
      today: summarizeDay(today, todayCount),
      stats: this.stats(days, today),
      bonusTiers: BONUS_TIERS,
      goals: active.filter((goal) => goal.canCheckIn),
    };
  }

  async create(owner: Owner, input: GoalInput): Promise<GoalView> {
    const startDate = input.startDate ?? dateIn(owner.timezone);
    if (input.endDate && input.endDate < startDate) {
      throw fieldError('endDate', msg('validation.endBeforeStart'));
    }

    const [goal] = await this.db
      .insert(goals)
      .values({ ...input, startDate, userId: owner.id })
      .returning();
    this.logger.log(`Created goal ${goal!.id}`);
    return (await this.present(owner, [goal!]))[0]!;
  }

  async update(owner: Owner, id: string, input: GoalInput): Promise<GoalView> {
    const existing = await this.findOwned(owner, id);
    const startDate = input.startDate ?? existing.startDate;
    if (input.endDate && input.endDate < startDate) {
      throw fieldError('endDate', msg('validation.endBeforeStart'));
    }

    const [goal] = await this.db
      .update(goals)
      .set({ ...input, startDate, updatedAt: new Date() })
      .where(eq(goals.id, id))
      .returning();
    return (await this.present(owner, [goal!]))[0]!;
  }

  async archive(owner: Owner, id: string): Promise<GoalView> {
    await this.findOwned(owner, id);
    const [goal] = await this.db
      .update(goals)
      .set({ archivedAt: new Date(), updatedAt: new Date() })
      .where(eq(goals.id, id))
      .returning();
    return (await this.present(owner, [goal!]))[0]!;
  }

  async unarchive(owner: Owner, id: string): Promise<GoalView> {
    await this.findOwned(owner, id, { includeArchived: true });
    const [goal] = await this.db
      .update(goals)
      .set({ archivedAt: null, updatedAt: new Date() })
      .where(eq(goals.id, id))
      .returning();
    return (await this.present(owner, [goal!]))[0]!;
  }

  /** Deletes the goal and, by cascade, its check-ins: its points leave the score. */
  async remove(owner: Owner, id: string) {
    await this.findOwned(owner, id, { includeArchived: true });
    await this.db.delete(goals).where(eq(goals.id, id));
    this.logger.log(`Deleted goal ${id}`);
  }

  async checkIn(owner: Owner, id: string, input: CheckInInput): Promise<CheckInResult> {
    const goal = await this.findOwned(owner, id);
    const today = dateIn(owner.timezone);
    if (!isOpen(goal, today)) throw new BadRequestException(msg('goal.notActiveToday'));

    const note = input.note ?? '';
    await this.db
      .insert(checkIns)
      .values({ goalId: id, userId: owner.id, date: today, note })
      // Checking again only updates the note; there is one check-in per day.
      .onConflictDoUpdate({
        target: [checkIns.goalId, checkIns.date],
        set: input.note === undefined ? { goalId: id } : { note },
      });

    return this.checkInResult(owner, goal, today);
  }

  async undoCheckIn(owner: Owner, id: string): Promise<CheckInResult> {
    const goal = await this.findOwned(owner, id);
    const today = dateIn(owner.timezone);
    await this.db.delete(checkIns).where(and(eq(checkIns.goalId, id), eq(checkIns.date, today)));
    return this.checkInResult(owner, goal, today);
  }

  /** Check-ins per day over the owner's whole history, oldest first. */
  async dailyCounts(userId: string) {
    return this.db
      .select({ date: checkIns.date, count: count() })
      .from(checkIns)
      .where(eq(checkIns.userId, userId))
      .groupBy(checkIns.date)
      .orderBy(asc(checkIns.date));
  }

  /** Computed on every read, never stored: a change of tiers applies to past days. */
  stats(days: Array<{ date: string; count: number }>, today: string): Stats {
    const streaks = computeStreaks(
      days.map(({ date }) => date),
      today,
    );
    return {
      points: days.reduce((sum, day) => sum + dayPoints(day.count), 0),
      checkIns: days.reduce((sum, day) => sum + day.count, 0),
      currentStreak: streaks.current,
      longestStreak: streaks.longest,
    };
  }

  private async checkInResult(owner: Owner, goal: Goal, today: string): Promise<CheckInResult> {
    const [[view], [todayCount]] = await Promise.all([
      this.present(owner, [goal]),
      this.db
        .select({ value: count() })
        .from(checkIns)
        .where(and(eq(checkIns.userId, owner.id), eq(checkIns.date, today))),
    ]);
    return { goal: view!, today: summarizeDay(today, todayCount?.value ?? 0) };
  }

  /** Goals as the API shows them, with one query for the check-ins of all of them. */
  private async present(owner: Owner, rows: Goal[]): Promise<GoalView[]> {
    if (rows.length === 0) return [];
    const today = dateIn(owner.timezone);
    const recent = await this.db
      .select({ goalId: checkIns.goalId, date: checkIns.date, note: checkIns.note })
      .from(checkIns)
      .where(
        and(
          inArray(
            checkIns.goalId,
            rows.map(({ id }) => id),
          ),
          gte(checkIns.date, earliestPeriodStart(rows, today)),
        ),
      );
    return rows.map((goal) => presentGoal(goal, recent, today));
  }

  /** The same answer for "missing" and "not yours" keeps other people's goals hidden. */
  private async findOwned(owner: Owner, id: string, { includeArchived = false } = {}): Promise<Goal> {
    const [goal] = await this.db
      .select()
      .from(goals)
      .where(
        and(
          eq(goals.id, id),
          eq(goals.userId, owner.id),
          includeArchived ? undefined : isNull(goals.archivedAt),
        ),
      );
    if (!goal) throw new NotFoundException(msg('goal.notFound'));
    return goal;
  }
}
