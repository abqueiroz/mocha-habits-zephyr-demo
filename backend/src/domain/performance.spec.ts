import { listYears, resolveRange, summarizeRange, WEEKS_IN_GRAPH } from './performance.js';
import { dayOfWeek } from './dates.js';

describe('resolveRange', () => {
  it('covers a calendar year', () => {
    expect(resolveRange('2026-12-02', 2025)).toEqual({ from: '2025-01-01', to: '2025-12-31' });
  });

  it('covers whole weeks up to today, starting on a Sunday', () => {
    const { from, to } = resolveRange('2026-12-02');
    expect(to).toBe('2026-12-02');
    expect(dayOfWeek(from)).toBe(0);
    const days = (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    expect(days).toBe(WEEKS_IN_GRAPH * 7 + dayOfWeek(to) + 1);
  });
});

describe('listYears', () => {
  it('lists every year up to today, newest first', () => {
    expect(listYears('2024-06-01', '2026-12-02')).toEqual([2026, 2025, 2024]);
  });

  it('always lists the current year', () => {
    expect(listYears('2026-12-02', '2026-12-02')).toEqual([2026]);
  });
});

describe('summarizeRange', () => {
  it('totals check-ins, points and weekdays, and finds the best day', () => {
    const summary = summarizeRange([
      { date: '2026-11-29', count: 1 }, // Sunday
      { date: '2026-11-30', count: 3 }, // Monday
      { date: '2026-12-07', count: 3 }, // Monday, tie: the earlier one stays
    ]);

    expect(summary).toEqual({
      activeDays: 3,
      bestDay: { date: '2026-11-30', count: 3 },
      checkIns: 7,
      points: 10 + 45 + 45,
      weekdays: [1, 6, 0, 0, 0, 0, 0],
    });
  });

  it('handles an empty range', () => {
    expect(summarizeRange([])).toEqual({
      activeDays: 0,
      bestDay: null,
      checkIns: 0,
      points: 0,
      weekdays: [0, 0, 0, 0, 0, 0, 0],
    });
  });
});
