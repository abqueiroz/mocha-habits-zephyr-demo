import { computeObjective } from './objective.js';

const bookConfig = { total: 200, pace: 10, unit: 'páginas' };

describe('computeObjective', () => {
  it('starts with the initial pace and total', () => {
    expect(computeObjective(bookConfig, [], '2026-11-01')).toEqual({
      total: 200,
      unit: 'páginas',
      pace: 10,
      currentPace: 10,
      todayTarget: 10,
      todayDone: 0,
      completed: 0,
      remaining: 200,
      remainingCheckIns: 20,
      doneToday: false,
    });
  });

  it('records partial progress on the day without confirming the check-in', () => {
    const state = computeObjective(
      bookConfig,
      [{ date: '2026-11-01', amount: 4 }],
      '2026-11-01',
    );

    expect(state).toMatchObject({
      todayTarget: 10,
      todayDone: 4,
      completed: 4,
      remaining: 196,
      currentPace: 11,
      doneToday: false,
    });
  });

  it('confirms the check-in once cumulative progress for the day reaches the target', () => {
    const state = computeObjective(
      bookConfig,
      [{ date: '2026-11-01', amount: 10 }],
      '2026-11-01',
    );

    expect(state).toMatchObject({
      todayTarget: 10,
      todayDone: 10,
      completed: 10,
      remaining: 190,
      currentPace: 10,
      remainingCheckIns: 19,
      doneToday: true,
    });
  });

  it('recalibrates the pace downward after advancing more than the daily target', () => {
    const todayState = computeObjective(
      bookConfig,
      [{ date: '2026-11-01', amount: 30 }],
      '2026-11-01',
    );
    const nextDayState = computeObjective(
      bookConfig,
      [{ date: '2026-11-01', amount: 30 }],
      '2026-11-02',
    );

    expect(todayState).toMatchObject({
      todayTarget: 10,
      todayDone: 30,
      completed: 30,
      remaining: 170,
      currentPace: 9,
      remainingCheckIns: 19,
      doneToday: true,
    });
    expect(nextDayState).toMatchObject({
      todayTarget: 9,
      todayDone: 0,
      completed: 30,
      remaining: 170,
      currentPace: 9,
      remainingCheckIns: 19,
      doneToday: false,
    });
  });

  it('recalibrates the pace upward on the next day after a partial day', () => {
    const nextDayState = computeObjective(
      bookConfig,
      [{ date: '2026-11-01', amount: 5 }],
      '2026-11-02',
    );

    expect(nextDayState).toMatchObject({
      todayTarget: 11,
      todayDone: 0,
      completed: 5,
      remaining: 195,
      currentPace: 11,
      doneToday: false,
    });
  });

  it('caps the final day target at the remaining balance', () => {
    const state = computeObjective(
      bookConfig,
      [{ date: '2026-11-01', amount: 196 }],
      '2026-11-02',
    );

    expect(state).toMatchObject({
      todayTarget: 1,
      currentPace: 1,
      remaining: 4,
      remainingCheckIns: 19,
      doneToday: false,
    });

    const finished = computeObjective(
      bookConfig,
      [
        { date: '2026-11-01', amount: 196 },
        { date: '2026-11-02', amount: 4 },
      ],
      '2026-11-02',
    );

    expect(finished).toMatchObject({
      completed: 200,
      remaining: 0,
      currentPace: 0,
      remainingCheckIns: 0,
      doneToday: true,
    });
  });
});
