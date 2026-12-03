// From Mocha Habits (frontend/src/features/profile/profile-api.ts), without
// following people. Shared: Home (goals remote) and Performance (performance
// remote) both read the profile and use the streak shields.
import { showSnackbar } from '@mocha/design-system'
import type { HomeProfile, Profile } from '@mocha-demo/api-types'
import { translate } from '@mocha-demo/messages'
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { api } from './api'
import { queryClient } from './query-client'

/**
 * The shield endpoints answer with the owner's profile (last 12 months, the
 * key the Performance page uses): store it, and let other years' graphs,
 * which show protected days too, refresh when they are next on screen.
 */
function storeOwnProfile(profile: Profile) {
  const id = profile.user.publicId.toUpperCase()
  queryClient.setQueryData(['profiles', id, undefined], profile)
  // The Home view is a subset of the same response.
  const { user, isOwner, streakShields, today, stats, bonusTiers, goals } = profile
  const home: HomeProfile = { user, isOwner, streakShields, today, stats, bonusTiers, goals }
  queryClient.setQueryData(['profiles', id, 'home'], home)
  return queryClient.invalidateQueries({
    queryKey: ['profiles', id],
    predicate: ({ queryKey }) => typeof queryKey[2] === 'number',
  })
}

export function useProfile(publicId: string, year?: number) {
  const search = year ? `?year=${year}` : ''

  return useQuery({
    queryKey: ['profiles', publicId.toUpperCase(), year],
    queryFn: ({ signal }) => api<Profile>(`/profiles/${encodeURIComponent(publicId)}${search}`, { signal }),
    placeholderData: keepPreviousData,
  })
}

/**
 * What the Home page shows, without the graph and the rest of the full
 * profile: a fraction of the size and of the server's work. Its own key, so
 * it never stands in for the full profile on other pages.
 */
export function useHomeProfile(publicId: string) {
  return useQuery({
    queryKey: ['profiles', publicId.toUpperCase(), 'home'],
    queryFn: ({ signal }) => api<HomeProfile>(`/profiles/${encodeURIComponent(publicId)}?view=home`, { signal }),
  })
}

export function useBuyStreakShield() {
  return useMutation({
    mutationFn: () => api<Profile>('/profiles/streak-shields/buy', { method: 'POST' }),
    onSuccess: (profile) => {
      showSnackbar({
        title: translate('profile:toast.shieldBought'),
        description: translate('profile:toast.shieldBoughtDesc'),
        variant: 'success',
      })
      return storeOwnProfile(profile)
    },
  })
}

export function useUseStreakShield() {
  return useMutation({
    mutationFn: (date?: string) =>
      api<Profile>('/profiles/streak-shields/use', {
        method: 'POST',
        body: { date },
      }),
    onSuccess: (profile) => {
      showSnackbar({
        title: translate('profile:toast.shieldUsed'),
        description: translate('profile:toast.shieldUsedDesc'),
        variant: 'success',
      })
      return storeOwnProfile(profile)
    },
  })
}
