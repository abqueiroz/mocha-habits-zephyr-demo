import { Inject, Injectable } from '@nestjs/common';
import type { PerformanceView } from '@mocha-demo/api-types';
import { and, asc, eq, gte, lte } from 'drizzle-orm';
import { DATABASE } from '../database/database.constants.js';
import type { Database } from '../database/database.types.js';
import { checkIns, goals, type User } from '../database/schema.js';
import { dateIn } from '../domain/dates.js';
import { listYears, resolveRange, summarizeRange } from '../domain/performance.js';
import { dayPoints } from '../domain/scoring.js';
import { GoalsService } from '../goals/goals.service.js';

@Injectable()
export class PerformanceService {
  constructor(
    @Inject(DATABASE) private readonly db: Database,
    private readonly goals: GoalsService,
  ) {}

  async get(owner: User, year?: number): Promise<PerformanceView> {
    const today = dateIn(owner.timezone);
    const range = resolveRange(today, year);

    // Independent reads in one round trip.
    const [days, rows] = await Promise.all([
      this.goals.dailyCounts(owner.id),
      this.db
        .select({ date: checkIns.date, id: goals.id, title: goals.title, note: checkIns.note })
        .from(checkIns)
        .innerJoin(goals, eq(goals.id, checkIns.goalId))
        .where(
          and(
            eq(checkIns.userId, owner.id),
            gte(checkIns.date, range.from),
            lte(checkIns.date, range.to),
          ),
        )
        .orderBy(asc(goals.title)),
    ]);

    const inRange = days.filter(({ date }) => date >= range.from && date <= range.to);
    const summary = summarizeRange(inRange);
    const allTime = this.goals.stats(days, today);

    // Each day lists its goals by index, so a title travels once, not once per day.
    const contributionGoals: PerformanceView['contributionGoals'] = [];
    const indexById = new Map<string, number>();
    const goalsByDate = Map.groupBy(rows, ({ date }) => date);

    const firstDay = [days[0]?.date, dateIn(owner.timezone, owner.createdAt)]
      .filter((date): date is string => Boolean(date))
      .sort()[0]!;

    return {
      year: year ?? null,
      range,
      years: listYears(firstDay, today),
      contributions: inRange.map(({ date, count }) => ({
        date,
        count,
        points: dayPoints(count),
        goals: (goalsByDate.get(date) ?? []).map(({ id, title, note }) => {
          let index = indexById.get(id);
          if (index === undefined) {
            index = contributionGoals.push({ id, title }) - 1;
            indexById.set(id, index);
          }
          return note ? { goal: index, note } : { goal: index };
        }),
      })),
      contributionGoals,
      stats: {
        points: summary.points,
        checkIns: summary.checkIns,
        activeDays: summary.activeDays,
        bestDay: summary.bestDay,
        currentStreak: allTime.currentStreak,
        longestStreak: allTime.longestStreak,
      },
      weekdays: summary.weekdays,
    };
  }
}
