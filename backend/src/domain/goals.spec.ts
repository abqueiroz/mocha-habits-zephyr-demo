import { earliestPeriodStart, isOpen, presentGoal, type GoalRecord } from './goals.js';

const today = '2026-12-02'; // a Wednesday

const goal = (overrides: Partial<GoalRecord> = {}): GoalRecord => ({
  id: 'g1',
  title: 'Run',
  description: '',
  period: 'weekly',
  target: 3,
  visibility: 'private',
  startDate: '2026-11-01',
  endDate: null,
  archivedAt: null,
  ...overrides,
});

describe('isOpen', () => {
  it('accepts days between the start and end dates, inclusive', () => {
    const window = { startDate: '2026-12-01', endDate: '2026-12-03' };
    expect(isOpen(window, '2026-11-30')).toBe(false);
    expect(isOpen(window, '2026-12-01')).toBe(true);
    expect(isOpen(window, '2026-12-03')).toBe(true);
    expect(isOpen(window, '2026-12-04')).toBe(false);
  });

  it('has no end without an end date', () => {
    expect(isOpen({ startDate: '2026-01-01', endDate: null }, '2099-01-01')).toBe(true);
  });
});

describe('earliestPeriodStart', () => {
  it('reaches back to the start of the longest period', () => {
    expect(earliestPeriodStart([{ period: 'daily' }, { period: 'monthly' }], today)).toBe('2026-12-01');
    expect(earliestPeriodStart([{ period: 'weekly' }], today)).toBe('2026-11-29');
  });

  it('is today with no goals', () => {
    expect(earliestPeriodStart([], today)).toBe(today);
  });
});

describe('presentGoal', () => {
  it('counts only check-ins of this goal inside the current week', () => {
    const view = presentGoal(
      goal(),
      [
        { goalId: 'g1', date: '2026-11-28', note: '' }, // last week (Saturday)
        { goalId: 'g1', date: '2026-11-29', note: '' }, // Sunday: this week
        { goalId: 'g1', date: today, note: 'tired' },
        { goalId: 'other', date: today, note: '' },
      ],
      today,
    );

    expect(view.progress).toEqual({ count: 2, target: 3, completed: false });
    expect(view.doneToday).toBe(true);
    expect(view.todayNote).toBe('tired');
  });

  it('completes the period once the target is reached', () => {
    const view = presentGoal(
      goal({ period: 'daily', target: 1 }),
      [{ goalId: 'g1', date: today, note: '' }],
      today,
    );
    expect(view.progress.completed).toBe(true);
  });

  it('cannot be checked when archived or outside its dates', () => {
    expect(presentGoal(goal({ archivedAt: new Date() }), [], today).canCheckIn).toBe(false);
    expect(presentGoal(goal({ startDate: '2026-12-03' }), [], today).canCheckIn).toBe(false);
    expect(presentGoal(goal({ endDate: '2026-12-01' }), [], today).canCheckIn).toBe(false);
    expect(presentGoal(goal(), [], today).canCheckIn).toBe(true);
  });
});
