// From Mocha Habits (backend/src/goals/goals.service.ts), without challenges
// (their goals, broadcasts and notifications) and the History page.
import { BadRequestException, Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import {
  msg,
  type CheckInInput,
  type CheckInResult,
  type DaySummary,
  type Goal as GoalView,
  type GoalInput,
} from '@mocha-demo/api-types';
import { and, asc, count, eq, gte, inArray, isNull } from 'drizzle-orm';
import { addDays, dateIn, periodBounds } from '../common/dates.js';
import { dayBonus, dayPoints, nextBonusTier } from '../common/scoring.js';
import { DATABASE } from '../database/database.constants.js';
import type { Database } from '../database/database.types.js';
import { checkIns, goalProgress, goals, type Goal } from '../database/schema.js';
import type { AuthUser as CurrentUser } from '../auth/auth.types.js';
import { computeObjective } from './objective.js';

@Injectable()
export class GoalsService {
  private readonly logger = new Logger(GoalsService.name);

  constructor(@Inject(DATABASE) private readonly db: Database) {}

  /** Lists a user's goals with their progress in the current period. */
  async list(
    owner: { id: string; timezone: string },
    {
      publicOnly = false,
      includeArchived = false,
      goalId,
    }: { publicOnly?: boolean; includeArchived?: boolean; goalId?: string } = {},
  ): Promise<GoalView[]> {
    const rows = await this.db
      .select()
      .from(goals)
      .where(
        and(
          eq(goals.userId, owner.id),
          includeArchived ? undefined : isNull(goals.archivedAt),
          publicOnly ? eq(goals.visibility, 'public') : undefined,
          // One goal, as a write answers it: its own rows only, not the whole list.
          goalId ? eq(goals.id, goalId) : undefined,
        ),
      )
      .orderBy(asc(goals.createdAt));

    if (rows.length === 0) return [];

    const goalIds = rows.map((goal) => goal.id);
    const today = dateIn(owner.timezone);
    const yesterday = addDays(today, -1);
    const periods = rows.map((goal) => periodBounds(today, goal.period));
    const since = [yesterday, ...periods.map(({ start }) => start)].sort()[0];
    const [recent, progressRows] = await Promise.all([
      this.db
        .select({
          goalId: checkIns.goalId,
          date: checkIns.date,
          note: checkIns.note,
        })
        .from(checkIns)
        .where(and(inArray(checkIns.goalId, goalIds), gte(checkIns.date, since))),
      this.db
        .select({
          goalId: goalProgress.goalId,
          date: goalProgress.date,
          amount: goalProgress.amount,
          note: goalProgress.note,
        })
        .from(goalProgress)
        .where(inArray(goalProgress.goalId, goalIds))
        .orderBy(asc(goalProgress.date)),
    ]);

    return rows.map((goal, index) => {
      const { start, end } = periods[index];
      const goalCheckIns = recent.filter(({ goalId }) => goalId === goal.id);
      const dates = goalCheckIns
        .filter(({ date }) => date >= start && date <= end)
        .map(({ date }) => date);

      const goalProgressList = progressRows.filter(({ goalId }) => goalId === goal.id);

      const todayCheckIn = goalCheckIns.find(({ date }) => date === today);
      const todayProgress = goalProgressList.find(({ date }) => date === today);
      const todayNote = todayProgress?.note || todayCheckIn?.note || '';

      const doneYesterday = goalCheckIns.some(({ date }) => date === yesterday);
      const isArchived = Boolean(goal.archivedAt);

      const objectiveState =
        goal.objectiveTotal !== null && goal.objectivePace !== null
          ? computeObjective(
              {
                total: goal.objectiveTotal,
                pace: goal.objectivePace,
                unit: goal.objectiveUnit,
              },
              goalProgressList,
              today,
            )
          : null;

      return {
        id: goal.id,
        title: goal.title,
        description: goal.description,
        period: goal.period,
        target: goal.target,
        visibility: goal.visibility,
        startDate: goal.startDate,
        endDate: goal.endDate,
        archivedAt: goal.archivedAt ? goal.archivedAt.toISOString() : null,
        objective: objectiveState
          ? {
              total: objectiveState.total,
              unit: objectiveState.unit,
              pace: objectiveState.pace,
              currentPace: objectiveState.currentPace,
              todayTarget: objectiveState.todayTarget,
              todayDone: objectiveState.todayDone,
              completed: objectiveState.completed,
              remaining: objectiveState.remaining,
              remainingCheckIns: objectiveState.remainingCheckIns,
            }
          : null,
        progress: {
          count: dates.length,
          target: goal.target,
          completed: dates.length >= goal.target,
        },
        doneToday: dates.includes(today),
        doneYesterday,
        todayNote,
        canCheckIn: !isArchived && this.isOpen(goal, today),
        canCheckInYesterday: !isArchived && !doneYesterday && this.isOpen(goal, yesterday),
      };
    });
  }

  async create(user: CurrentUser, input: GoalInput) {
    const startDate = dateIn(user.timezone);
    this.assertEndDate(input.endDate, startDate);

    const { objective, ...fields } = input;
    const [goal] = await this.db
      .insert(goals)
      .values({
        ...fields,
        objectiveTotal: objective?.total ?? null,
        objectivePace: objective?.pace ?? null,
        objectiveUnit: objective?.unit ?? '',
        userId: user.id,
        startDate,
      })
      .returning({ id: goals.id });

    this.logger.log(`User ${user.publicId} created goal ${goal.id}`);
    return this.present(user, goal.id);
  }

  async update(user: CurrentUser, id: string, input: GoalInput) {
    const goal = await this.findOwned(user, id);
    const { objective, ...fields } = input;
    this.assertEndDate(input.endDate, goal.startDate);

    await this.db
      .update(goals)
      .set({
        ...fields,
        objectiveTotal: objective?.total ?? null,
        objectivePace: objective?.pace ?? null,
        objectiveUnit: objective?.unit ?? '',
        updatedAt: new Date(),
      })
      .where(eq(goals.id, id));

    this.logger.log(`User ${user.publicId} updated goal ${id}`);
    return this.present(user, id);
  }

  async remove(user: CurrentUser, id: string) {
    await this.findOwned(user, id);
    await this.db.delete(goals).where(eq(goals.id, id));
    this.logger.log(`User ${user.publicId} deleted goal ${id}`);
  }

  async archive(user: CurrentUser, id: string) {
    await this.findOwned(user, id, { includeArchived: true });

    await this.db
      .update(goals)
      .set({ archivedAt: new Date(), updatedAt: new Date() })
      .where(eq(goals.id, id));

    this.logger.log(`User ${user.publicId} archived goal ${id}`);
    return this.present(user, id, { includeArchived: true });
  }

  async unarchive(user: CurrentUser, id: string) {
    await this.findOwned(user, id, { includeArchived: true });

    await this.db
      .update(goals)
      .set({ archivedAt: null, updatedAt: new Date() })
      .where(eq(goals.id, id));

    this.logger.log(`User ${user.publicId} unarchived goal ${id}`);
    return this.present(user, id, { includeArchived: true });
  }

  async checkIn(user: CurrentUser, id: string, input: CheckInInput = {}): Promise<CheckInResult> {
    const goal = await this.findOwned(user, id);
    const today = dateIn(user.timezone);
    const yesterday = addDays(today, -1);
    const targetDate = input.date ?? today;
    const cleanNote = input.note?.trim() ?? '';

    if (targetDate !== today && targetDate !== yesterday) {
      throw new BadRequestException(msg('goal.checkInWindow'));
    }

    if (!this.isOpen(goal, targetDate)) {
      throw new BadRequestException(msg('goal.notActiveOnDate'));
    }

    const before = await this.countCheckIns(user.id, targetDate);
    let completedGoalOnDate = false;

    if (goal.objectiveTotal !== null && goal.objectivePace !== null) {
      const entries = await this.db
        .select({
          date: goalProgress.date,
          amount: goalProgress.amount,
          note: goalProgress.note,
        })
        .from(goalProgress)
        .where(eq(goalProgress.goalId, id))
        .orderBy(asc(goalProgress.date));

      const config = {
        total: goal.objectiveTotal,
        pace: goal.objectivePace,
        unit: goal.objectiveUnit,
      };
      const stateBefore = computeObjective(config, entries, targetDate);
      const added = input.amount ?? Math.max(1, stateBefore.todayTarget - stateBefore.todayDone);
      const nextAmount = stateBefore.todayDone + added;
      const existingProgress = entries.find(({ date }) => date === targetDate);
      const nextNote = cleanNote || existingProgress?.note || '';

      await this.db
        .insert(goalProgress)
        .values({
          goalId: id,
          userId: user.id,
          date: targetDate,
          amount: nextAmount,
          note: nextNote,
        })
        .onConflictDoUpdate({
          target: [goalProgress.goalId, goalProgress.date],
          set: {
            amount: nextAmount,
            note: nextNote,
            updatedAt: new Date(),
          },
        });

      const nextEntries = [
        ...entries.filter(({ date }) => date !== targetDate),
        { date: targetDate, amount: nextAmount },
      ];
      const stateAfter = computeObjective(config, nextEntries, targetDate);

      if (stateAfter.doneToday) {
        await this.db
          .insert(checkIns)
          .values({
            goalId: id,
            userId: user.id,
            date: targetDate,
            note: nextNote,
          })
          .onConflictDoUpdate({
            target: [checkIns.goalId, checkIns.date],
            set: { note: nextNote },
          });
        completedGoalOnDate = true;
      }
    } else {
      await this.db
        .insert(checkIns)
        .values({
          goalId: id,
          userId: user.id,
          date: targetDate,
          note: cleanNote,
        })
        .onConflictDoUpdate({
          target: [checkIns.goalId, checkIns.date],
          set: cleanNote ? { note: cleanNote } : { date: targetDate },
        });
      completedGoalOnDate = true;
    }

    const after = await this.countCheckIns(user.id, targetDate);
    const todayTotal = targetDate === today ? after : await this.countCheckIns(user.id, today);

    this.logger.log(
      `User ${user.publicId} checked in goal ${id} on ${targetDate} (${completedGoalOnDate ? 'completed' : 'partial progress'})`,
    );

    return {
      goal: await this.present(user, id),
      today: this.summarizeDay(todayTotal),
      bonusEarned: dayBonus(after) - dayBonus(before),
    };
  }

  async undoCheckIn(user: CurrentUser, id: string, date?: string): Promise<CheckInResult> {
    await this.findOwned(user, id);

    const today = dateIn(user.timezone);
    const yesterday = addDays(today, -1);
    const targetDate = date ?? today;

    if (targetDate !== today && targetDate !== yesterday) {
      throw new BadRequestException(msg('goal.undoWindow'));
    }

    await Promise.all([
      this.db.delete(checkIns).where(and(eq(checkIns.goalId, id), eq(checkIns.date, targetDate))),
      this.db
        .delete(goalProgress)
        .where(and(eq(goalProgress.goalId, id), eq(goalProgress.date, targetDate))),
    ]);
    this.logger.log(`User ${user.publicId} undid check-in of goal ${id} on ${targetDate}`);

    return {
      goal: await this.present(user, id),
      today: this.summarizeDay(await this.countCheckIns(user.id, today)),
    };
  }

  summarizeDay(checkInCount: number): DaySummary {
    return {
      checkIns: checkInCount,
      bonus: dayBonus(checkInCount),
      points: dayPoints(checkInCount),
      nextTier: nextBonusTier(checkInCount),
    };
  }

  private async countCheckIns(userId: string, date: string) {
    const [result] = await this.db
      .select({ value: count() })
      .from(checkIns)
      .where(and(eq(checkIns.userId, userId), eq(checkIns.date, date)));

    return result.value;
  }

  private async present(
    user: CurrentUser,
    id: string,
    { includeArchived = false }: { includeArchived?: boolean } = {},
  ) {
    const [goal] = await this.list(user, { includeArchived, goalId: id });
    return goal!;
  }

  private async findOwned(
    user: CurrentUser,
    id: string,
    { includeArchived = false }: { includeArchived?: boolean } = {},
  ): Promise<Goal> {
    const [goal] = await this.db
      .select()
      .from(goals)
      .where(
        and(
          eq(goals.id, id),
          eq(goals.userId, user.id),
          includeArchived ? undefined : isNull(goals.archivedAt),
        ),
      );

    // The same answer for "missing" and "not yours" keeps other goals hidden.
    if (!goal) throw new NotFoundException(msg('goal.notFound'));

    return goal;
  }

  private isOpen(goal: Goal, today: string) {
    return today >= goal.startDate && (goal.endDate === null || today <= goal.endDate);
  }

  private assertEndDate(endDate: string | null, startDate: string) {
    if (endDate && endDate < startDate) {
      throw new BadRequestException(msg('goal.endBeforeStart'));
    }
  }
}
