import '../../styles.css'
import { Button, Skeleton } from '@mocha/design-system'
import { useMe } from '@mocha-demo/api-client'
import type { GoalView } from '@mocha-demo/api-types'
import { common, errorMessage } from '@mocha-demo/i18n'
import { DeleteDialog, ErrorState, PageHeader, PageState } from '@mocha-demo/ui'
import { useAtomValue } from 'jotai'
import { Plus } from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import { GoalDialog } from '../../components/goal-dialog'
import { useGoals } from '../../hooks/queries'
import { useCheckIn } from '../../hooks/use-check-in'
import { useArchiveGoal, useDeleteGoal, useRestoreGoal } from '../../hooks/use-goal-mutations'
import { goalsText } from '../../i18n'
import { goalFiltersAtom } from '../../state'
import { GoalCard } from './components/goal-card'
import { GoalFilters } from './components/goal-filters'

type Editing = { goal?: GoalView } | null

/** Exposed as `goals/GoalsPage`: every goal, with filters and actions. */
export default function GoalsPage() {
  const t = goalsText.useT()
  const tc = common.useT()
  const filters = useAtomValue(goalFiltersAtom)
  const search = useDeferredValue(filters.search.trim().toLocaleLowerCase())
  const goals = useGoals(filters.status)
  const me = useMe()
  const checkIn = useCheckIn()
  const archive = useArchiveGoal()
  const restore = useRestoreGoal()
  const remove = useDeleteGoal()
  const [editing, setEditing] = useState<Editing>(null)
  const [deleting, setDeleting] = useState<GoalView | null>(null)

  const visible = (goals.data ?? []).filter(
    (goal) =>
      (filters.period === 'all' || goal.period === filters.period) &&
      (!search || goal.title.toLocaleLowerCase().includes(search)),
  )
  const doneToday = (goals.data ?? []).filter(checkIn.isDone).length
  const today = me.data?.today ?? new Date().toISOString().slice(0, 10)
  const createButton = (
    <Button leftIcon={<Plus className="gl:size-4" aria-hidden />} onClick={() => setEditing({})}>
      {t('goals.create')}
    </Button>
  )

  return (
    <div className="gl:flex gl:flex-col gl:gap-5">
      <PageHeader
        title={t('goals.title')}
        description={
          goals.data && filters.status === 'active'
            ? t('goals.summary', { count: goals.data.length, done: doneToday })
            : t('goals.description')
        }
        actions={createButton}
      />
      <GoalFilters />
      {goals.isPending ? (
        <Skeleton variant="card-list" />
      ) : goals.isError ? (
        <ErrorState title={errorMessage(goals.error)} onRetry={() => goals.refetch()} retrying={goals.isFetching} />
      ) : visible.length === 0 ? (
        goals.data.length > 0 ? (
          <PageState state="no-search-results" title={t('goals.empty.filtered')} description={t('goals.description')} />
        ) : filters.status === 'active' ? (
          <PageState
            state="general-empty"
            title={t('goals.empty.active')}
            description={t('goals.empty.activeDescription')}
            actions={createButton}
          />
        ) : (
          <PageState state="no-data" title={t('goals.empty.archived')} description={t('goals.empty.archivedDescription')} />
        )
      ) : (
        <ul className="gl:flex gl:flex-col gl:gap-2.5">
          {visible.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              today={today}
              done={checkIn.isDone(goal)}
              onToggle={() => checkIn.toggle(goal)}
              onEdit={() => setEditing({ goal })}
              onArchive={() => archive.mutate(goal.id)}
              onRestore={() => restore.mutate(goal.id)}
              onDelete={() => setDeleting(goal)}
            />
          ))}
        </ul>
      )}

      {editing && <GoalDialog goal={editing.goal} onClose={() => setEditing(null)} />}
      <DeleteDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t('goals.delete.title')}
        description={t('goals.delete.description', { title: deleting?.title ?? '' })}
        confirmLabel={tc('actions.delete')}
        loading={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting.id, { onSettled: () => setDeleting(null) })}
      />
    </div>
  )
}
