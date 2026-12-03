import type { Period } from '@mocha-demo/api-types'
import { atom } from 'jotai'

export interface GoalFilters {
  status: 'active' | 'archived'
  period: 'all' | Period
  search: string
}

/** The Goals page filters. An atom, so they survive leaving the page and coming back. */
export const goalFiltersAtom = atom<GoalFilters>({ status: 'active', period: 'all', search: '' })

/**
 * Check-in taps not sent yet, per goal: what the server had at the first tap
 * and what the person wants now. Taps flip the box at once; one request per
 * goal goes out after 800 ms without taps, and none if it ended where it
 * started (Mocha's toggleTodayCheckIn).
 */
export const pendingCheckInsAtom = atom<Record<string, { server: boolean; desired: boolean }>>({})
