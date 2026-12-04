import { useMemo, useState } from 'react'
import type { DatagridColumnDef } from '@mocha/design-system'
import { shiftDate, toIsoDate, useT } from '@mocha-demo/messages'
import type { Goal } from '@mocha-demo/api-types'
import {
  toggleTodayCheckIn,
  useArchiveGoal,
  usePendingCheckIns,
  useToggleCheckIn,
  useUnarchiveGoal,
} from '../../../service/api'
import { GoalActionsMenu } from '../components/GoalActionsMenu'
import { GoalFrequencyCell } from '../components/GoalFrequencyCell'
import { GoalIdentityCell } from '../components/GoalIdentityCell'
import { GoalProgressCell } from '../components/GoalProgressCell'
import { GoalStatusChip } from '../components/GoalStatusChip'
import type { AdvancingState } from '../types'

interface UseGoalsColumnsOptions {
  onEdit: (goal: Goal) => void
  onAdvance: (state: AdvancingState) => void
}

/** The table's columns, with the row actions wired to the API. */
export function useGoalsColumns({ onEdit, onAdvance }: UseGoalsColumnsOptions) {
  const t = useT('goals')
  const toggleCheckIn = useToggleCheckIn()
  const pendingCheckIns = usePendingCheckIns()
  const archiveGoal = useArchiveGoal()
  const unarchiveGoal = useUnarchiveGoal()
  // The device's calendar day; the account timezone follows the device.
  const [yesterdayIso] = useState(() => shiftDate(toIsoDate(new Date()), -1))

  return useMemo<DatagridColumnDef<Goal>[]>(
    () => [
      {
        source: 'title',
        label: t('page.columns.goal'),
        sortable: true,
        textWrap: 'wrap',
        cellClassName: 'overflow-hidden',
        render: (goal) => <GoalIdentityCell goal={goal} />,
      },
      {
        source: 'period',
        label: t('page.columns.frequency'),
        width: 152,
        cellClassName: 'overflow-hidden',
        render: (goal) => <GoalFrequencyCell goal={goal} />,
      },
      {
        source: 'progress',
        label: t('page.columns.progress'),
        width: 236,
        cellClassName: 'overflow-hidden',
        render: (goal) => <GoalProgressCell goal={goal} />,
      },
      {
        source: 'doneToday',
        label: t('page.columns.status'),
        width: 132,
        cellClassName: 'overflow-hidden',
        render: (goal) => <GoalStatusChip goal={goal} />,
      },
      {
        source: 'id',
        label: <span className="sr-only">{t('page.columns.actions')}</span>,
        width: 56,
        align: 'right',
        cellClassName: 'overflow-hidden',
        render: (goal) => (
          <GoalActionsMenu
            goal={goal}
            checkInPending={pendingCheckIns.has(goal.id)}
            restoring={unarchiveGoal.isPending}
            onRestore={() => unarchiveGoal.mutate(goal.id)}
            onArchive={() => archiveGoal.mutate(goal.id)}
            onEdit={() => onEdit(goal)}
            onAdvance={() => onAdvance({ id: goal.id })}
            onToggleToday={() => toggleTodayCheckIn(goal)}
            onLogYesterday={() => {
              if (goal.objective) {
                onAdvance({ id: goal.id, date: yesterdayIso })
              } else {
                toggleCheckIn.mutate({ goal, date: yesterdayIso })
              }
            }}
          />
        ),
      },
    ],
    [
      archiveGoal,
      onAdvance,
      onEdit,
      pendingCheckIns,
      t,
      toggleCheckIn,
      unarchiveGoal,
      yesterdayIso,
    ],
  )
}
