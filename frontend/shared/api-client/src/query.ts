import type { GoalsQuery, Me } from '@mocha-demo/api-types'
import { MutationCache, QueryClient, useQuery } from '@tanstack/react-query'
import { api } from './api'

/**
 * Every query key, in one place: the shell and both remotes share one
 * QueryClient (a Module Federation singleton), so a check-in made in the
 * `goals` remote can refresh the `performance` remote's data by key.
 */
export const queryKeys = {
  me: ['me'] as const,
  home: ['home'] as const,
  goals: (filter?: GoalsQuery) => (filter ? (['goals', filter] as const) : (['goals'] as const)),
  performance: (year?: number | null) =>
    year === undefined ? (['performance'] as const) : (['performance', year ?? 'last-12-months'] as const),
}

/**
 * Mocha's caching rules: every request costs (a small API, a database that
 * should be allowed to rest), so data stays fresh for 30 s and in memory for
 * 30 min, and a focused tab refreshes what is stale.
 */
export function createQueryClient({
  onMutationError,
}: {
  /**
   * Errors of mutations that don't show them in place (forms set
   * `meta: { inlineErrors: true }`): the shell turns them into a toast.
   */
  onMutationError?: (error: unknown) => void
} = {}) {
  return new QueryClient({
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        if (!mutation.meta?.inlineErrors) onMutationError?.(error)
      },
    }),
    defaultOptions: {
      queries: { staleTime: 30_000, gcTime: 30 * 60_000, retry: 1, refetchOnWindowFocus: true },
    },
  })
}

export function useMe() {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: ({ signal }) => api<Me>('/me', { signal }),
    // Only this app changes it.
    staleTime: Infinity,
  })
}

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: { inlineErrors?: boolean }
  }
}
