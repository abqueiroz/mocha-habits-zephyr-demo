import { useMemo, useState } from 'react'
import type { Goal } from '@mocha-demo/api-types'
import type { PeriodFilter, StatusFilter, TypeFilter, VisibilityFilter } from '../types'

/**
 * The page's filters and search, and the goals they let through. Every change
 * runs `onChange` (back to the first page).
 */
export function useGoalsFilters(goals: Goal[], { onChange }: { onChange: () => void }) {
  const [period, setPeriodState] = useState<PeriodFilter>('all')
  const [status, setStatusState] = useState<StatusFilter>('all')
  const [type, setTypeState] = useState<TypeFilter>('all')
  const [visibility, setVisibilityState] = useState<VisibilityFilter>('all')
  const [search, setSearchState] = useState('')

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return goals.filter((goal) => {
      if (period !== 'all' && goal.period !== period) return false
      if (status === 'done_today' && !goal.doneToday) return false
      if (
        status === 'pending' &&
        (!goal.canCheckIn || goal.doneToday || goal.progress.completed)
      ) {
        return false
      }
      if (type === 'objective' && !goal.objective) return false
      if (type === 'regular' && goal.objective) return false
      if (visibility !== 'all' && goal.visibility !== visibility) return false
      if (query) {
        const haystack = [goal.title, goal.description]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })
  }, [goals, period, search, status, type, visibility])

  const hasActiveFilter =
    period !== 'all' ||
    status !== 'all' ||
    type !== 'all' ||
    visibility !== 'all' ||
    Boolean(search.trim())

  /** Wraps a setter so the change also goes back to the first page. */
  const withChange =
    <T>(set: (value: T) => void) =>
    (value: T) => {
      set(value)
      onChange()
    }

  const clearFilters = () => {
    setPeriodState('all')
    setStatusState('all')
    setTypeState('all')
    setVisibilityState('all')
    setSearchState('')
    onChange()
  }

  return {
    period,
    status,
    type,
    visibility,
    search,
    setPeriod: withChange(setPeriodState),
    setStatus: withChange(setStatusState),
    setType: withChange(setTypeState),
    setVisibility: withChange(setVisibilityState),
    setSearch: withChange(setSearchState),
    /** For the metric cards: picks the status, or clears it if already picked. */
    toggleStatus: (value: Exclude<StatusFilter, 'all'>) => {
      setStatusState((prev) => (prev === value ? 'all' : value))
      onChange()
    },
    toggleType: (value: Exclude<TypeFilter, 'all'>) => {
      setTypeState((prev) => (prev === value ? 'all' : value))
      onChange()
    },
    filtered,
    hasActiveFilter,
    clearFilters,
  }
}
