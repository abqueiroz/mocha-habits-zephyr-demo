import { api, queryKeys } from '@mocha-demo/api-client'
import type { Me, ProfileInput } from '@mocha-demo/api-types'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: ProfileInput) => api<Me>('/me', { method: 'PATCH', body: input }),
    // The form shows its own errors.
    meta: { inlineErrors: true },
    onSuccess: (me) => {
      // The response is the new state: no refetch needed.
      queryClient.setQueryData(queryKeys.me, me)
      // A new timezone can move "today": everything dated must be read again.
      void queryClient.invalidateQueries({ predicate: ({ queryKey }) => queryKey[0] !== 'me' })
    },
  })
}
