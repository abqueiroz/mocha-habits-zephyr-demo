import { showSnackbar } from '@mocha/design-system'
import { useMutation, useQuery } from '@tanstack/react-query'
import { translate } from '@mocha-demo/messages'
import { api } from '@mocha-demo/api-client'
import { queryClient } from '@mocha-demo/api-client'
import type { BadgeId, BadgesResponse } from '@mocha-demo/api-types'

export const BADGES_KEY = ['badges'] as const

/** The whole catalog with the signed-in person's progress. Owner only. */
export function useBadges({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: BADGES_KEY,
    queryFn: () => api<BadgesResponse>('/badges'),
    enabled,
  })
}

/** Features a badge on the profile; `null` shows none. */
export function useSelectBadge() {
  return useMutation({
    // The picker shows the error inline; skip the global error snackbar.
    meta: { inlineErrors: true },
    mutationFn: (badgeId: BadgeId | null) =>
      api<BadgesResponse>('/badges/selected', {
        method: 'PUT',
        body: { badgeId },
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(BADGES_KEY, data)
      showSnackbar(
        data.selectedBadgeId
          ? {
              title: translate('profile:badges.toast.selected'),
              description: translate('profile:badges.toast.selectedDesc'),
              variant: 'success',
            }
          : {
              title: translate('profile:badges.toast.cleared'),
              variant: 'success',
            },
      )
      // The badges list is the response itself; the profile shows the badge.
      return queryClient.invalidateQueries({ queryKey: ['profiles'] })
    },
  })
}
