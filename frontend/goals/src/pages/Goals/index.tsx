// From Mocha Habits (frontend/src/features/goals/goals-page.tsx), without
// challenges: no origin filter, no "From challenges" card, no challenge links.
import { useState } from 'react'
import { Button, Datagrid } from '@mocha/design-system'
import { Archive, Plus } from 'lucide-react'
import { DATAGRID_CLASS, ErrorState, PageHeader, PageState } from '@mocha-demo/ui'
import { useT } from '@mocha-demo/messages'
import type { Goal } from '@mocha-demo/api-types'
import { GoalProgressDialog } from '../../components'
import { GoalDialog } from '../../components/GoalDialog'
import { useClientPagination } from '../../hooks'
import { GoalsFilters } from './components/GoalsFilters'
import { GoalsMetrics } from './components/GoalsMetrics'
import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from './constants'
import { useGoalsColumns } from './hooks/useGoalsColumns'
import { useGoalsData } from './hooks/useGoalsData'
import { useGoalsFilters } from './hooks/useGoalsFilters'
import { useGoalsMetrics } from './hooks/useGoalsMetrics'
import type { AdvancingState } from './types'

export default function GoalsPage() {
  const t = useT(['goals', 'common'])
  const { resetPage, paginate } = useClientPagination(DEFAULT_PAGE_SIZE)
  const {
    allGoals,
    goals,
    archivedCount,
    view,
    toggleView,
    isPending,
    isError,
    refetch,
    isRefetching,
  } = useGoalsData({ onViewChange: resetPage })
  const filters = useGoalsFilters(goals, { onChange: resetPage })
  const metrics = useGoalsMetrics(goals)

  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Goal>()
  const [advancingState, setAdvancingState] = useState<AdvancingState>()
  const advancing = allGoals?.find((goal) => goal.id === advancingState?.id)

  const columns = useGoalsColumns({ onEdit: setEditing, onAdvance: setAdvancingState })
  const page = paginate(filters.filtered)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('page.title')}
        className="pb-3"
        description={t('page.description')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {archivedCount > 0 && (
              <Button
                variant={view === 'archived' ? 'primary' : 'outlined-secondary'}
                size="sm"
                leftIcon={<Archive className="size-4" aria-hidden />}
                onClick={toggleView}
              >
                {t('page.archivedButton', { count: archivedCount })}
              </Button>
            )}
            <Button
              size='sm'
              leftIcon={<Plus className="size-4" aria-hidden />}
              onClick={() => setCreating(true)}
            >
              {t('page.newGoal')}
            </Button>
          </div>
        }
      />

      {goals.length > 0 && (
        <GoalsMetrics
          metrics={metrics}
          status={filters.status}
          type={filters.type}
          onToggleStatus={filters.toggleStatus}
          onToggleType={filters.toggleType}
        />
      )}

      {(isPending || goals.length > 0) && <GoalsFilters {...filters} />}

      {isError && (
        <ErrorState
          title={t('page.loadError')}
          onRetry={refetch}
          retrying={isRefetching}
        />
      )}

      {!isError && !isPending && goals.length === 0 && (
        <PageState
          state="general-empty"
          title={t('page.empty.title')}
          description={t('page.empty.description')}
          actions={
            <Button
              leftIcon={<Plus className="size-4" aria-hidden />}
              onClick={() => setCreating(true)}
            >
              {t('page.newGoal')}
            </Button>
          }
        />
      )}

      {!isError &&
        !isPending &&
        goals.length > 0 &&
        filters.filtered.length === 0 && (
          <PageState
            state="no-search-results"
            title={t('page.emptyFiltered.title')}
            description={t('page.emptyFiltered.description')}
            actions={
              <Button variant="outlined-secondary" onClick={filters.clearFilters}>
                {t('common:actions.clearFilters')}
              </Button>
            }
          />
        )}

      {!isError && (isPending || filters.filtered.length > 0) && (
        <Datagrid
          className={DATAGRID_CLASS}
          tableClassName="min-w-[1040px]"
          data={page.pageItems}
          columns={columns}
          loading={isPending}
          getRowId={(goal) => goal.id}
          pagination={page.totalCount > DEFAULT_PAGE_SIZE}
          pageIndex={page.pageIndex}
          pageSize={page.pageSize}
          pageCount={page.pageCount}
          totalCount={page.totalCount}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          onPaginationChange={page.onPaginationChange}
        />
      )}

      <GoalDialog open={creating} onOpenChange={setCreating} />
      <GoalDialog
        open={Boolean(editing)}
        goal={editing}
        onOpenChange={(open) => !open && setEditing(undefined)}
      />
      <GoalProgressDialog
        open={Boolean(advancing)}
        goal={advancing}
        date={advancingState?.date}
        onOpenChange={(open) => !open && setAdvancingState(undefined)}
      />
    </div>
  )
}
