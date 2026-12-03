import { api } from '@mocha-demo/api-client'
import type { GoalInput, GoalView } from '@mocha-demo/api-types'
import { showSnackbar } from '@mocha/design-system'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { goalsText } from '../i18n'
import { refreshCheckInData } from './queries'

/**
 * Every change to a goal touches Home, the lists and the graph (a deleted
 * goal takes its check-ins with it), so all of them refresh.
 */
function useGoalMutation<Variables>(
  request: (variables: Variables) => Promise<unknown>,
  success: Parameters<typeof goalsText.t>[0],
  { inlineErrors = false } = {},
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: request,
    meta: { inlineErrors },
    onSuccess: async () => {
      await refreshCheckInData(queryClient)
      showSnackbar({ title: goalsText.t(success), variant: 'success' })
    },
  })
}

export const useCreateGoal = () =>
  useGoalMutation((input: GoalInput) => api<GoalView>('/goals', { method: 'POST', body: input }), 'goals.toast.created', {
    inlineErrors: true,
  })

export const useUpdateGoal = () =>
  useGoalMutation(
    ({ id, input }: { id: string; input: GoalInput }) => api<GoalView>(`/goals/${id}`, { method: 'PUT', body: input }),
    'goals.toast.updated',
    { inlineErrors: true },
  )

export const useArchiveGoal = () =>
  useGoalMutation((id: string) => api<GoalView>(`/goals/${id}/archive`, { method: 'POST' }), 'goals.toast.archived')

export const useRestoreGoal = () =>
  useGoalMutation((id: string) => api<GoalView>(`/goals/${id}/unarchive`, { method: 'POST' }), 'goals.toast.restored')

export const useDeleteGoal = () =>
  useGoalMutation((id: string) => api<void>(`/goals/${id}`, { method: 'DELETE' }), 'goals.toast.deleted')
