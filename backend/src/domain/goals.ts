import type { GoalView, Period, Visibility } from '@mocha-demo/api-types';
import { periodBounds } from './dates.js';

export interface GoalRecord {
  id: string;
  title: string;
  description: string;
  period: Period;
  target: number;
  visibility: Visibility;
  startDate: string;
  endDate: string | null;
  archivedAt: Date | null;
}

export interface CheckInRecord {
  goalId: string;
  date: string;
  note: string;
}

/** Whether a goal accepts a check-in on `date`: between its start and end dates. */
export function isOpen(goal: Pick<GoalRecord, 'startDate' | 'endDate'>, date: string) {
  return date >= goal.startDate && (goal.endDate === null || date <= goal.endDate);
}

/**
 * The first day whose check-ins `presentGoal` may need for every goal: the
 * start of the longest period containing today (a month).
 */
export function earliestPeriodStart(goals: Pick<GoalRecord, 'period'>[], today: string) {
  return goals.map(({ period }) => periodBounds(today, period).start).sort()[0] ?? today;
}

/**
 * A goal as the API shows it, from the goal and its recent check-ins (at least
 * those since `earliestPeriodStart`). Same rules as Mocha's GoalsService.list.
 */
export function presentGoal(goal: GoalRecord, checkIns: CheckInRecord[], today: string): GoalView {
  const { start, end } = periodBounds(today, goal.period);
  const own = checkIns.filter(({ goalId }) => goalId === goal.id);
  const inPeriod = own.filter(({ date }) => date >= start && date <= end).length;
  const todayCheckIn = own.find(({ date }) => date === today);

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
    progress: { count: inPeriod, target: goal.target, completed: inPeriod >= goal.target },
    doneToday: Boolean(todayCheckIn),
    todayNote: todayCheckIn?.note ?? '',
    canCheckIn: !goal.archivedAt && isOpen(goal, today),
  };
}
