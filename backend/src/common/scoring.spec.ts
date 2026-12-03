import {
  computeStreaks,
  dayBonus,
  dayPoints,
  nextBonusTier,
} from './scoring.js';

describe('scoring', () => {
  it.each([
    [0, 0],
    [1, 0],
    [2, 5],
    [3, 15],
    [4, 15],
    [5, 40],
    [8, 80],
    [20, 80],
  ])('gives %i check-ins a bonus of %i', (checkIns, bonus) => {
    expect(dayBonus(checkIns)).toBe(bonus);
  });

  it('adds the bonus to the base points', () => {
    expect(dayPoints(3)).toBe(45);
  });

  it('finds the next tier', () => {
    expect(nextBonusTier(0)).toEqual({ checkIns: 2, bonus: 5 });
    expect(nextBonusTier(3)).toEqual({ checkIns: 5, bonus: 40 });
    expect(nextBonusTier(8)).toBeNull();
  });
});

describe('computeStreaks', () => {
  const today = '2026-11-02';

  it('counts a streak that includes today', () => {
    expect(
      computeStreaks(['2026-10-31', '2026-11-01', today], today).current,
    ).toBe(3);
  });

  it('keeps the streak alive while today is still open', () => {
    expect(computeStreaks(['2026-10-31', '2026-11-01'], today).current).toBe(2);
  });

  it('breaks after a full day without check-ins', () => {
    expect(computeStreaks(['2026-10-31'], today).current).toBe(0);
  });

  it('finds the longest streak in the past', () => {
    expect(
      computeStreaks(
        ['2026-01-01', '2026-01-02', '2026-01-03', '2026-02-01', today],
        today,
      ),
    ).toEqual({ current: 1, longest: 3 });
  });

  it('handles no check-ins', () => {
    expect(computeStreaks([], today)).toEqual({ current: 0, longest: 0 });
  });

  it('bridges missed days when protected by a streak freeze', () => {
    expect(
      computeStreaks(
        ['2026-10-30', '2026-10-31', today],
        today,
        ['2026-11-01'],
      ),
    ).toEqual({ current: 3, longest: 3 });

    expect(
      computeStreaks(['2026-10-30', '2026-10-31'], today, ['2026-11-01']),
    ).toEqual({ current: 2, longest: 2 });
  });
});
