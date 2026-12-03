import { api, queryKeys } from '@mocha-demo/api-client'
import type { GoalView, GoalsQuery, HomeView } from '@mocha-demo/api-types'
import { useQuery, type QueryClient } from '@tanstack/react-query'

export function useHome() {
  return useQuery({
    queryKey: queryKeys.home,
    queryFn: ({ signal }) => api<HomeView>('/home', { signal }),
  })
}

export function useGoals(status: GoalsQuery['status']) {
  return useQuery({
    queryKey: queryKeys.goals({ status }),
    queryFn: ({ signal }) => api<GoalView[]>(`/goals?status=${status}`, { signal }),
  })
}

/**
 * After a check-in: Home, the goal lists and the `performance` remote's graph
 * all changed. One QueryClient serves every remote, so invalidating by key
 * here refreshes a page that another remote owns.
 */
export function refreshCheckInData(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.home }),
    queryClient.invalidateQueries({ queryKey: queryKeys.goals() }),
    queryClient.invalidateQueries({ queryKey: queryKeys.performance() }),
  ])
}
