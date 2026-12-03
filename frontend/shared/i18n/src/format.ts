import { i18n } from './instance'

/*
 * Dates and numbers follow the active language. Dates are `YYYY-MM-DD` in the
 * person's timezone already, so they are formatted as UTC calendar dates: no
 * second timezone conversion that could move them a day.
 */
const asUtc = (date: string) => new Date(`${date}T00:00:00Z`)

export function formatDate(date: string, options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }) {
  return new Intl.DateTimeFormat(i18n.language, { ...options, timeZone: 'UTC' }).format(asUtc(date))
}

export function formatNumber(value: number, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(i18n.language, options).format(value)
}

/** 0 = January. */
export function monthShort(month: number) {
  return new Intl.DateTimeFormat(i18n.language, { month: 'short', timeZone: 'UTC' })
    .format(new Date(Date.UTC(2026, month, 1)))
    .replace('.', '')
}

/** 0 = Sunday. 2026-11-29 was a Sunday. */
export function weekdayName(weekday: number, width: 'short' | 'long' = 'short') {
  return new Intl.DateTimeFormat(i18n.language, { weekday: width, timeZone: 'UTC' })
    .format(new Date(Date.UTC(2026, 10, 29 + weekday)))
    .replace('.', '')
}
