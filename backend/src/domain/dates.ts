// From Mocha Habits (backend/src/common/dates.ts), unchanged.
export type Period = 'daily' | 'weekly' | 'monthly';

const toUtc = (date: string) => new Date(`${date}T00:00:00Z`);
const toIso = (date: Date) => date.toISOString().slice(0, 10);

/** The calendar date in a timezone, as YYYY-MM-DD. */
export function dateIn(timezone: string, at = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(at);
}

/** The clock time in a timezone, as HH:mm. */
export function timeIn(timezone: string, at = new Date()) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(at);
}

export function isTimezone(value: string) {
  try {
    new Intl.DateTimeFormat('en-CA', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export function addDays(date: string, days: number) {
  const result = toUtc(date);
  result.setUTCDate(result.getUTCDate() + days);
  return toIso(result);
}

/** 0 is Sunday, matching the columns of the contribution graph. */
export function dayOfWeek(date: string) {
  return toUtc(date).getUTCDay();
}

/** The calendar day, week (Sunday to Saturday) or month containing `date`. */
export function periodBounds(date: string, period: Period) {
  if (period === 'daily') return { start: date, end: date };

  if (period === 'weekly') {
    const start = addDays(date, -dayOfWeek(date));
    return { start, end: addDays(start, 6) };
  }

  const { year, month } = {
    year: toUtc(date).getUTCFullYear(),
    month: toUtc(date).getUTCMonth(),
  };
  return {
    start: toIso(new Date(Date.UTC(year, month, 1))),
    end: toIso(new Date(Date.UTC(year, month + 1, 0))),
  };
}

/** How many calendar periods a date window touches. */
export function countPeriods(start: string, end: string, period: Period) {
  let count = 0;
  let cursor = start;

  while (cursor <= end) {
    count += 1;
    cursor = addDays(periodBounds(cursor, period).end, 1);
  }

  return count;
}
