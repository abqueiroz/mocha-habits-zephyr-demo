import { useMemo, useState } from 'react'
import { shiftDate } from '@mocha-demo/messages'
import type { Goal, HomeProfile } from '@mocha-demo/api-types'
import {
  toggleTodayCheckIn,
  usePendingCheckIns,
  useToggleCheckIn,
} from '../../../../../service/api'

/** Which goal's progress dialog is open, and for which day (yesterday) if not today. */
interface AdvancingState {
  id: string
  date?: string
}

/** Today's checklist: the goals split by state, and the check-ins made from it. */
export function useTodayPanel(profile: HomeProfile) {
  const [creating, setCreating] = useState(false)
  const [showCompleted, setShowCompleted] = useState(false)
  const [showYesterday, setShowYesterday] = useState(false)
  const [advancingState, setAdvancingState] = useState<AdvancingState>()
  const toggle = useToggleCheckIn()
  const pending = usePendingCheckIns()

  const goals = profile.goals.filter((goal) => goal.canCheckIn)
  const pendingGoals = goals.filter(
    (goal) => !goal.doneToday && !goal.progress.completed,
  )
  const completedGoals = goals.filter(
    (goal) => goal.doneToday || goal.progress.completed,
  )
  const done = goals.filter((goal) => goal.doneToday).length
  const advancing = profile.goals.find((goal) => goal.id === advancingState?.id)

  const yesterdayIso = shiftDate(profile.today.date, -1)

  const missedYesterdayGoals = useMemo(
    () => profile.goals.filter((goal) => goal.canCheckInYesterday),
    [profile.goals],
  )

  /** Goals with a numeric target open the progress dialog; the rest toggle at once. */
  const handleCheckChange = (goal: Goal) => {
    if (goal.objective) {
      setAdvancingState({ id: goal.id })
      return
    }
    toggleTodayCheckIn(goal)
  }

  const completeWithNote = (goal: Goal, note: string) =>
    toggle.mutate({ goal: { ...goal, doneToday: false }, note })

  const advance = (goal: Goal) => setAdvancingState({ id: goal.id })

  const completeYesterday = (goal: Goal) => {
    if (goal.objective) {
      setAdvancingState({ id: goal.id, date: yesterdayIso })
    } else {
      toggle.mutate({ goal, date: yesterdayIso })
    }
  }

  return {
    // Nothing left to do: the completed list opens by itself.
    completedExpanded: showCompleted || pendingGoals.length === 0,
    toggleCompleted: () => setShowCompleted((prev) => !prev),
    yesterdayExpanded: showYesterday,
    toggleYesterday: () => setShowYesterday((prev) => !prev),
    goals,
    pendingGoals,
    completedGoals,
    done,
    missedYesterdayGoals,
    pending,
    handleCheckChange,
    completeWithNote,
    advance,
    completeYesterday,
    creating,
    setCreating,
    advancing,
    advancingDate: advancingState?.date,
    closeAdvancing: () => setAdvancingState(undefined),
  }
}
