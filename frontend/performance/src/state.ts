import { atom } from 'jotai'

/** The year on the graph; null is the last 12 months. Kept when leaving the page. */
export const yearAtom = atom<number | null>(null)

/** The day open under the graph. Cleared when the year changes (a write-only atom). */
export const selectedDayAtom = atom<string | null>(null)

export const selectYearAtom = atom(null, (_get, set, year: number | null) => {
  set(yearAtom, year)
  set(selectedDayAtom, null)
})
