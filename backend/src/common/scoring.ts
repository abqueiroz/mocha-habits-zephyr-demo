import { addDays } from './dates.js';

export const POINTS_PER_CHECK_IN = 10;
/** Granted once per day, on the first time the user opens the app. */
export const DAILY_LOGIN_POINTS = 5;
export const STREAK_SHIELD_COST = 500;
export const MAX_STREAK_SHIELDS = 3;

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

/**
 * A streak counts consecutive days with a check-in. It stays alive until the
 * end of today, so it only breaks after a full day without one.
 * Frozen dates (Streak Shields) bridge missed days without breaking the run.
 */
export function computeStreaks(
  dates: string[],
  today: string,
  frozenDates: string[] = [],
) {
  const days = new Set(dates);
  const frozen = new Set(frozenDates.filter((d) => !days.has(d)));
  const allDates = [...new Set([...days, ...frozen])].sort();

  let longest = 0;
  let run = 0;
  let previous: string | undefined;

  for (const date of allDates) {
    const isConsecutive = Boolean(previous && addDays(previous, 1) === date);

    if (days.has(date)) {
      run = isConsecutive ? run + 1 : 1;
      longest = Math.max(longest, run);
      previous = date;
    } else if (frozen.has(date) && run > 0 && isConsecutive) {
      // Frozen day bridges an active run without adding to the check-in day count.
      previous = date;
    } else {
      run = 0;
      previous = undefined;
    }
  }

  let current = 0;
  let cursor =
    days.has(today) || frozen.has(today) ? today : addDays(today, -1);

  while (days.has(cursor) || frozen.has(cursor)) {
    if (days.has(cursor)) {
      current += 1;
    }
    cursor = addDays(cursor, -1);
  }

  return { current, longest };
}
