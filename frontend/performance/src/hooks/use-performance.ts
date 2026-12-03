import { api, queryKeys } from '@mocha-demo/api-client'
import type { PerformanceView } from '@mocha-demo/api-types'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

export function usePerformance(year: number | null) {
  return useQuery({
    queryKey: queryKeys.performance(year),
    queryFn: ({ signal }) => api<PerformanceView>(year ? `/performance?year=${year}` : '/performance', { signal }),
    // Switching years keeps the old graph on screen until the new one arrives.
    placeholderData: keepPreviousData,
  })
}
