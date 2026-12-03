// From Mocha Habits (backend/src/common/scoring.ts), without streak shields
// and the daily-login bonus, which this demo leaves out.
import { addDays } from './dates.js';

export const POINTS_PER_CHECK_IN = 10;

/** The more goals completed in a single day, the larger the day's bonus. */
export const BONUS_TIERS = [
  { checkIns: 2, bonus: 5 },
  { checkIns: 3, bonus: 15 },
  { checkIns: 5, bonus: 40 },
  { checkIns: 8, bonus: 80 },
] as const;

export function dayBonus(checkIns: number): number {
  return BONUS_TIERS.reduce(
    (bonus, tier) => (checkIns >= tier.checkIns ? tier.bonus : bonus),
    0,
  );
}

export function dayPoints(checkIns: number) {
  return checkIns * POINTS_PER_CHECK_IN + dayBonus(checkIns);
}

export function nextBonusTier(checkIns: number) {
  return BONUS_TIERS.find((tier) => tier.checkIns > checkIns) ?? null;
}

/** Today's score: what the Home bonus meter and every check-in answer show. */
export function summarizeDay(date: string, checkIns: number) {
  return {
    date,
    checkIns,
    bonus: dayBonus(checkIns),
    points: dayPoints(checkIns),
    nextTier: nextBonusTier(checkIns),
  };
}

/**
 * A streak counts consecutive days with a check-in. It stays alive until the
 * end of today, so it only breaks after a full day without one.
 */
export function computeStreaks(dates: string[], today: string) {
  const days = new Set(dates);
  const sorted = [...days].sort();

  let longest = 0;
  let run = 0;
  let previous: string | undefined;

  for (const date of sorted) {
    run = previous && addDays(previous, 1) === date ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = date;
  }

  let current = 0;
  let cursor = days.has(today) ? today : addDays(today, -1);

  while (days.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  return { current, longest };
}
