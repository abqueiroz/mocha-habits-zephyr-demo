import { useState, type FormEvent } from 'react'
import { ApiError } from '@mocha-demo/api-client'
import type { Goal, GoalObjective } from '@mocha-demo/api-types'
import { useAdvanceGoal, useUndoGoalProgress } from '../../../service/api'

/** What the objective looks like once `amount` is logged. */
export interface ProgressForecast {
  nextTodayDone: number
  nextCompleted: number
  nextRemaining: number
  totalPercent: number
  willConfirmToday: boolean
  sessionsAfterToday: number
  nextPace: number
}

export function forecastProgress(objective: GoalObjective, amount: number): ProgressForecast {
  const nextTodayDone = objective.todayDone + amount
  const nextCompleted = objective.completed + amount
  const nextRemaining = Math.max(0, objective.total - nextCompleted)
  const totalPercent = Math.min(
    100,
    Math.round(
      (Math.min(nextCompleted, objective.total) / objective.total) * 100,
    ),
  )
  const willConfirmToday =
    nextTodayDone >= objective.todayTarget || nextCompleted >= objective.total

  const sessionsAfterToday = Math.max(
    1,
    objective.todayDone > 0
      ? objective.remainingCheckIns
      : Math.max(1, objective.remainingCheckIns - 1),
  )
  const nextPace =
    nextRemaining === 0
      ? 0
      : Math.min(
          nextRemaining,
          Math.max(1, Math.ceil(nextRemaining / sessionsAfterToday)),
        )

  return {
    nextTodayDone,
    nextCompleted,
    nextRemaining,
    totalPercent,
    willConfirmToday,
    sessionsAfterToday,
    nextPace,
  }
}

/** The "log progress" form: the amount, the note and what they will change. */
export function useGoalProgressForm({
  goal,
  date,
  onClose,
}: {
  goal: Goal
  date?: string
  onClose: () => void
}) {
  const objective = goal.objective!
  const missingToday = Math.max(0, objective.todayTarget - objective.todayDone)
  const defaultAmount =
    missingToday > 0
      ? missingToday
      : Math.max(1, objective.currentPace || objective.pace)

  const [amount, setAmount] = useState(defaultAmount)
  const [note, setNote] = useState(date ? '' : (goal.todayNote ?? ''))
  const advance = useAdvanceGoal()
  const undo = useUndoGoalProgress()

  const safeAmount = Math.max(0, amount)
  const forecast = forecastProgress(objective, safeAmount)

  const fieldErrors =
    advance.error instanceof ApiError ? advance.error.fieldErrors : {}

  const changeAmount = (value: number) => {
    advance.reset()
    setAmount(value)
  }

  const adjustAmount = (delta: number) => {
    advance.reset()
    setAmount((current) => Math.max(1, (current || 0) + delta))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    advance.mutate(
      {
        goalId: goal.id,
        amount: safeAmount,
        note: note.trim() || undefined,
        date,
      },
      { onSuccess: onClose },
    )
  }

  const resetToday = () => undo.mutate(goal.id, { onSuccess: onClose })

  return {
    objective,
    amount,
    safeAmount,
    changeAmount,
    adjustAmount,
    note,
    setNote,
    forecast,
    fieldErrors,
    advance,
    undo,
    canResetToday: objective.todayDone > 0 || goal.doneToday,
    handleSubmit,
    resetToday,
  }
}
