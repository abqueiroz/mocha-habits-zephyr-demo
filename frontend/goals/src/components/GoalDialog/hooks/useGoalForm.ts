import { useState, type FormEvent } from 'react'
import { ApiError } from '@mocha-demo/api-client'
import type { Goal, GoalInput, GoalObjectiveInput } from '@mocha-demo/api-types'
import { useUserGoalTemplates } from '../../../hooks'
import {
  useArchiveGoal,
  useDeleteGoal,
  useSaveGoal,
  useUnarchiveGoal,
} from '../../../service/api'
import { emptyGoal } from '../constants'
import { toGoalInput } from '../utils/toGoalInput'

/** The create/edit form's state and what it sends. */
export function useGoalForm({ goal, onClose }: { goal?: Goal; onClose: () => void }) {
  const [form, setForm] = useState<GoalInput>(goal ? toGoalInput(goal) : emptyGoal)
  const [confirming, setConfirming] = useState(false)
  const [saveAsTemplate, setSaveAsTemplate] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(
    Boolean(goal?.description || goal?.endDate),
  )
  const userTemplates = useUserGoalTemplates()
  const save = useSaveGoal(goal?.id)
  const remove = useDeleteGoal()
  const archive = useArchiveGoal()
  const unarchive = useUnarchiveGoal()
  const isArchived = Boolean(goal?.archivedAt)

  const fieldErrors =
    save.error instanceof ApiError ? save.error.fieldErrors : {}
  const hasFieldErrors = Object.keys(fieldErrors).length > 0

  const update = (changes: Partial<GoalInput>) => {
    save.reset()
    setForm((current) => ({ ...current, ...changes }))
  }

  const updateObjective = (changes: Partial<GoalObjectiveInput>) => {
    if (!form.objective) return
    update({ objective: { ...form.objective, ...changes } })
  }

  const plannedSessions = form.objective
    ? Math.ceil(form.objective.total / Math.max(1, form.objective.pace))
    : 0

  const activeAdvancedCount =
    (form.description.trim() ? 1 : 0) +
    (form.endDate ? 1 : 0) +
    (saveAsTemplate ? 1 : 0)

  // A description error opens the extras, where its field is.
  const advancedExpanded = showAdvanced || Boolean(fieldErrors.description?.[0])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    save.mutate(form, {
      onSuccess: () => {
        if (!goal && saveAsTemplate && !userTemplates.isFull)
          userTemplates.add(form)
        onClose()
      },
    })
  }

  const toggleArchived = () => {
    if (!goal) return
    if (isArchived) unarchive.mutate(goal.id, { onSuccess: onClose })
    else archive.mutate(goal.id, { onSuccess: onClose })
  }

  const confirmDelete = () => {
    if (goal) remove.mutate(goal.id, { onSuccess: onClose })
  }

  return {
    form,
    update,
    updateObjective,
    fieldErrors,
    hasFieldErrors,
    plannedSessions,
    activeAdvancedCount,
    advancedExpanded,
    toggleAdvanced: () => setShowAdvanced((prev) => !prev),
    saveAsTemplate,
    setSaveAsTemplate,
    userTemplates,
    confirming,
    setConfirming,
    isArchived,
    save,
    remove,
    isArchiving: archive.isPending || unarchive.isPending,
    handleSubmit,
    toggleArchived,
    confirmDelete,
  }
}
