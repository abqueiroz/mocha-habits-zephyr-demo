import { useCallback, useState } from 'react'

interface PaginationState {
  pageIndex: number
  pageSize: number
}

type PaginationUpdater = PaginationState | ((current: PaginationState) => PaginationState)

/**
 * Pages a list held in memory, for a Datagrid fed one page at a time. The page
 * index is clamped to the list, so a list that shrinks never shows an empty page.
 */
export function useClientPagination(initialPageSize = 10) {
  const [pageIndex, setPageIndex] = useState(0)
  const [pageSize, setPageSize] = useState(initialPageSize)

  const resetPage = useCallback(() => setPageIndex(0), [])

  const paginate = <T>(items: T[]) => {
    const pageCount = Math.max(1, Math.ceil(items.length / pageSize))
    const safePageIndex = Math.min(pageIndex, pageCount - 1)
    const pageItems = items.slice(
      safePageIndex * pageSize,
      safePageIndex * pageSize + pageSize,
    )

    const onPaginationChange = (updater: PaginationUpdater) => {
      const current = { pageIndex: safePageIndex, pageSize }
      const next = typeof updater === 'function' ? updater(current) : updater
      setPageIndex(next.pageIndex)
      setPageSize(next.pageSize)
    }

    return {
      pageItems,
      pageIndex: safePageIndex,
      pageSize,
      pageCount,
      totalCount: items.length,
      onPaginationChange,
    }
  }

  return { resetPage, paginate }
}
