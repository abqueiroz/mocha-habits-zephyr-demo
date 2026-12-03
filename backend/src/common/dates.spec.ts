import {
  addDays,
  countPeriods,
  dateIn,
  dayOfWeek,
  isTimezone,
  periodBounds,
  timeIn,
} from './dates.js';

describe('dates', () => {
  it('uses the calendar date of the timezone', () => {
    const at = new Date('2026-11-03T01:00:00Z');

    expect(dateIn('America/Sao_Paulo', at)).toBe('2026-11-02');
    expect(dateIn('Asia/Tokyo', at)).toBe('2026-11-03');
  });

  it('uses the clock time of the timezone', () => {
    const at = new Date('2026-11-03T00:05:00Z');

    expect(timeIn('America/Sao_Paulo', at)).toBe('21:05');
    expect(timeIn('UTC', at)).toBe('00:05');
  });

  it('recognizes timezones', () => {
    expect(isTimezone('America/Sao_Paulo')).toBe(true);
    expect(isTimezone('Mars/Olympus')).toBe(false);
  });

  it('adds days across months and leap years', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
  });

  it('starts the week on Sunday', () => {
    expect(dayOfWeek('2026-11-01')).toBe(0);
    expect(periodBounds('2026-11-04', 'weekly')).toEqual({
      start: '2026-11-01',
      end: '2026-11-07',
    });
    expect(periodBounds('2026-11-01', 'weekly').start).toBe('2026-11-01');
  });

  it('finds the bounds of a month', () => {
    expect(periodBounds('2028-02-10', 'monthly')).toEqual({
      start: '2028-02-01',
      end: '2028-02-29',
    });
  });

  it('counts the periods a window touches', () => {
    expect(countPeriods('2026-11-01', '2026-11-10', 'daily')).toBe(10);
    expect(countPeriods('2026-11-07', '2026-11-08', 'weekly')).toBe(2);
    expect(countPeriods('2026-10-31', '2026-12-01', 'monthly')).toBe(3);
  });
});
