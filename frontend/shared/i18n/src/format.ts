// From Mocha Habits (frontend/src/lib/format.ts).
import type { Period } from '@mocha-demo/api-types'
import { currentLanguage, i18n } from './instance'

/*
 * Dates and numbers follow the language picked in the app. Formatters are
 * cached per language, since building an Intl formatter is not free.
 */
const formatters = new Map<string, Intl.DateTimeFormat>()

function dateFormat(name: string, options: Intl.DateTimeFormatOptions) {
  const language = currentLanguage()
  const key = `${language}:${name}`
  let format = formatters.get(key)
  if (!format) {
    format = new Intl.DateTimeFormat(language, options)
    formatters.set(key, format)
  }
  return format
}

/** Reads YYYY-MM-DD as a local date, so it never shifts by a day. */
export function parseDate(date: string) {
  const [year = 1970, month = 1, day = 1] = date.split('-').map(Number)
  return new Date(year, month - 1, day)
}

const DAY_MS = 86_400_000

/** Whole days from today until a YYYY-MM-DD date, never negative. */
export function daysUntil(date: string, from = new Date()) {
  const today = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  return Math.max(0, Math.round((parseDate(date).getTime() - today.getTime()) / DAY_MS))
}

export function toIsoDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

/**
 * Moves a YYYY-MM-DD date by whole days on the calendar. Never goes through
 * UTC (`toISOString`), which shifts the day in the evening in Brazil.
 */
export function shiftDate(date: string, days: number) {
  const parsed = parseDate(date)
  parsed.setDate(parsed.getDate() + days)
  return toIsoDate(parsed)
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

export const formatDay = (date: string) =>
  dateFormat('day', { day: 'numeric', month: 'short', year: 'numeric' }).format(parseDate(date))

/** Leaves the year out when it is the current one, for dense lists and tables. */
export function formatShortDay(date: string) {
  const parsed = parseDate(date)
  return parsed.getFullYear() === new Date().getFullYear()
    ? dateFormat('shortDay', { day: 'numeric', month: 'short' }).format(parsed)
    : formatDay(date)
}

export const formatMonth = (month: string) =>
  capitalize(
    dateFormat('month', { month: 'long', year: 'numeric' }).format(parseDate(`${month}-01`)),
  )

/** "Monday" / "Segunda-feira", capitalized for headings. */
export const formatWeekday = (date: string) =>
  capitalize(dateFormat('weekday', { weekday: 'long' }).format(parseDate(date)))

export const formatNumber = (value: number) => value.toLocaleString(currentLanguage())

export const formatDateTime = (value: string) =>
  dateFormat('dateTime', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))

export const periodLabel = (period: Period) => i18n.t(`period.${period}`)

/** "Diárias", "Semanais"… for filters over many goals. */
export const periodPluralLabel = (period: Period) => i18n.t(`period.${period}Plural`)

export const periodNounOf = (period: Exclude<Period, 'daily'>) => i18n.t(`period.noun.${period}`)

export function frequencyLabel(period: Period, target: number) {
  if (period === 'daily') return i18n.t('period.everyDay')
  return i18n.t('period.timesPer', { count: target, noun: periodNounOf(period) })
}

/** Short weekday names, Sunday first (0 is Sunday, as in the API). */
export const weekdayNames = () => i18n.t('weekdays.short', { returnObjects: true }) as string[]
