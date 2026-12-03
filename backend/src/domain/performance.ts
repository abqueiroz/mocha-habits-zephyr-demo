import { addDays, dayOfWeek } from './dates.js';
import { dayPoints } from './scoring.js';

/** The rolling graph shows 52 full weeks plus the current one. */
export const WEEKS_IN_GRAPH = 52;

/**
 * The dates the graph covers: a calendar year, or the last 52 weeks up to
 * today, starting on a Sunday so every column of the graph is a whole week.
 */
export function resolveRange(today: string, year?: number) {
  if (year) return { from: `${year}-01-01`, to: `${year}-12-31` };
  return { from: addDays(today, -(WEEKS_IN_GRAPH * 7 + dayOfWeek(today))), to: today };
}

/** Every year from the first day with possible activity to today, newest first. */
export function listYears(firstDay: string, today: string) {
  const first = Number(firstDay.slice(0, 4));
  const last = Number(today.slice(0, 4));
  return Array.from({ length: Math.max(1, last - first + 1) }, (_, index) => last - index);
}

/** Totals over the days in range: check-ins per day, as grouped by the database. */
export function summarizeRange(days: Array<{ date: string; count: number }>) {
  const weekdays = [0, 0, 0, 0, 0, 0, 0];
  let bestDay: { date: string; count: number } | null = null;
  let checkIns = 0;
  let points = 0;

  for (const day of days) {
    weekdays[dayOfWeek(day.date)]! += day.count;
    checkIns += day.count;
    points += dayPoints(day.count);
    // The earliest of equally good days wins, so the answer is stable.
    if (!bestDay || day.count > bestDay.count) bestDay = { date: day.date, count: day.count };
  }

  return { activeDays: days.length, bestDay, checkIns, points, weekdays };
}
