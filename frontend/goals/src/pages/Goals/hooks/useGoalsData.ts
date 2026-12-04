import { useEffect, useMemo, useState } from 'react'
import { useGoals } from '../../../service/api'
import type { GoalsView } from '../types'

/**
 * Every goal, archived included, and the view the page shows: the active
 * goals or the archived ones. `onViewChange` runs when the view switches.
 */
export function useGoalsData({ onViewChange }: { onViewChange: () => void }) {
  const {
    data: allGoals,
    isPending,
    isError,
    refetch,
    isRefetching,
  } = useGoals({ includeArchived: true })

  const [view, setView] = useState<GoalsView>('active')

  const activeGoals = useMemo(
    () => (allGoals ?? []).filter((g) => !g.archivedAt),
    [allGoals],
  )
  const archivedGoals = useMemo(
    () => (allGoals ?? []).filter((g) => Boolean(g.archivedAt)),
    [allGoals],
  )
  const goals =
    view === 'archived' && archivedGoals.length > 0
      ? archivedGoals
      : activeGoals

  // Leave the archived view once nothing is archived anymore (e.g. after
  // restoring the last goal), so the user lands back on the regular list.
  useEffect(() => {
    if (view === 'archived' && archivedGoals.length === 0) {
      setView('active')
      onViewChange()
    }
  }, [view, archivedGoals.length, onViewChange])

  const toggleView = () => {
    setView((prev) => (prev === 'archived' ? 'active' : 'archived'))
    onViewChange()
  }

  return {
    allGoals,
    goals,
    archivedCount: archivedGoals.length,
    view,
    toggleView,
    isPending,
    isError,
    refetch,
    isRefetching,
  }
}
