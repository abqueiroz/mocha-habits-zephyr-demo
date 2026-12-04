// From Mocha Habits (frontend/src/features/goals/goals-api.ts), without the
// History page's query and the challenges' caches. The check-in half lives in
// checkInApi.ts.
import { showSnackbar } from '@mocha/design-system'
import { useMutation, useQuery } from '@tanstack/react-query'
import { api, queryClient } from '@mocha-demo/api-client'
import type { Goal, GoalInput } from '@mocha-demo/api-types'
import { fixedT } from '@mocha-demo/messages'

const t = fixedT('goals')

export const GOALS_KEY = ['goals']
export const PROFILES_KEY = ['profiles']

/**
 * After goals change (created, edited, archived): goals feed the graph and
 * the score. Only what is on screen is refetched; the rest just goes stale.
 */
export function refreshGoalData() {
  return Promise.all(
    [GOALS_KEY, PROFILES_KEY].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
  )
}

/** After check-ins: the same caches. */
export function refreshCheckInData() {
  return refreshGoalData()
}

export function useGoals({
  includeArchived = false,
}: { includeArchived?: boolean } = {}) {
  return useQuery({
    queryKey: includeArchived ? [...GOALS_KEY, 'all'] : GOALS_KEY,
    queryFn: () =>
      api<Goal[]>(
        `/goals${includeArchived ? '?includeArchived=true' : ''}`,
      ),
  })
}

export function useSaveGoal(goalId?: string) {
  return useMutation({
    mutationFn: (input: GoalInput) =>
      goalId
        ? api<Goal>(`/goals/${goalId}`, { method: 'PUT', body: input })
        : api<Goal>('/goals', { method: 'POST', body: input }),
    meta: { inlineErrors: true },
    onSuccess: refreshGoalData,
  })
}

export function useArchiveGoal() {
  return useMutation({
    mutationFn: (id: string) =>
      api<Goal>(`/goals/${id}/archive`, { method: 'POST' }),
    onSuccess: (goal) => {
      showSnackbar({
        title: t('toast.archived'),
        description: t('toast.archivedDesc', { title: goal.title }),
        variant: 'success',
      })
      return refreshGoalData()
    },
  })
}

export function useUnarchiveGoal() {
  return useMutation({
    mutationFn: (id: string) =>
      api<Goal>(`/goals/${id}/unarchive`, { method: 'POST' }),
    onSuccess: (goal) => {
      showSnackbar({
        title: t('toast.restored'),
        description: t('toast.restoredDesc', { title: goal.title }),
        variant: 'success',
      })
      return refreshGoalData()
    },
  })
}

export function useDeleteGoal() {
  return useMutation({
    mutationFn: (id: string) => api(`/goals/${id}`, { method: 'DELETE' }),
    onSuccess: refreshGoalData,
  })
}
