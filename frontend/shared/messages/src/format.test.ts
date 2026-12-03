import { describe, expect, it } from '@jest/globals'
import {
  daysUntil,
  formatDateTime,
  formatDay,
  formatMonth,
  formatNumber,
  formatShortDay,
  formatWeekday,
  frequencyLabel,
  parseDate,
  periodLabel,
  periodNounOf,
  periodPluralLabel,
  shiftDate,
  toIsoDate,
  weekdayNames,
} from './format'

describe('calendar dates (YYYY-MM-DD)', () => {
  it('reads a date as local, so it never shifts a day', () => {
    const date = parseDate('2026-12-03')
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2026, 11, 3])
    expect(toIsoDate(date)).toBe('2026-12-03')
  })

  it('moves by whole days across months and years', () => {
    expect(shiftDate('2026-12-31', 1)).toBe('2027-01-01')
    expect(shiftDate('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('counts whole days until a date, never negative', () => {
    const from = new Date(2026, 11, 3, 23, 30)
    expect(daysUntil('2026-12-10', from)).toBe(7)
    expect(daysUntil('2026-12-03', from)).toBe(0)
    expect(daysUntil('2026-11-01', from)).toBe(0)
  })
})

describe('formatting in English', () => {
  it('formats days, months and weekdays', () => {
    expect(formatDay('2026-12-03')).toBe('Dec 3, 2026')
    expect(formatMonth('2026-12')).toBe('December 2026')
    expect(formatWeekday('2026-12-03')).toBe('Thursday')
  })

  it('drops the year from a short day only in the current year', () => {
    const thisYear = new Date().getFullYear()
    expect(formatShortDay(`${thisYear}-01-15`)).toBe('Jan 15')
    expect(formatShortDay('2001-01-15')).toBe('Jan 15, 2001')
  })

  it('formats numbers and date-times', () => {
    expect(formatNumber(17710)).toBe('17,710')
    expect(formatDateTime('2026-12-03T15:56:00Z')).toMatch(/^Dec 3, \d{2}:\d{2} [AP]M$/)
  })
})

describe('periods', () => {
  it('names each period, alone and in filters', () => {
    expect(periodLabel('weekly')).toBe('Weekly')
    expect(periodPluralLabel('monthly')).toBe('Monthly')
    expect(periodNounOf('monthly')).toBe('month')
  })

  it('describes how often a goal is done', () => {
    expect(frequencyLabel('daily', 1)).toBe('Every day')
    expect(frequencyLabel('weekly', 3)).toBe('3x a week')
    expect(frequencyLabel('monthly', 2)).toBe('2x a month')
  })

  it('lists the weekdays from Sunday', () => {
    expect(weekdayNames()).toHaveLength(7)
    expect(weekdayNames()[0]).toBe('Sun')
  })
})
