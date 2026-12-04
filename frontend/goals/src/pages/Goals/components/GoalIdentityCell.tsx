import { Popover, PopoverTrigger } from '@mocha/design-system'
import { CheckCircle2, Globe, Lock, MessageSquareText, Target } from 'lucide-react'
import { useT } from '@mocha-demo/messages'
import type { Goal } from '@mocha-demo/api-types'
import { GoalDetailsPopoverContent } from '../../../components'
import { GoalStatusChip } from './GoalStatusChip'

/** The "Goal" column: icon, title (opens the details), type, visibility and today's note. */
export function GoalIdentityCell({ goal }: { goal: Goal }) {
  const t = useT('goals')
  const { objective } = goal
  const VisibilityIcon = goal.visibility === 'public' ? Globe : Lock
  const visibilityText = goal.visibility === 'public' ? t('row.public') : t('row.private')

  return (
    <div className="flex min-w-0 items-center gap-3 py-0.5">
      <div
        className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${objective
            ? 'bg-primary-subtle/25 text-primary-main'
            : 'bg-surface-3 text-content-secondary'
          }`}
      >
        {objective ? (
          <Target className="size-4" aria-hidden />
        ) : (
          <CheckCircle2 className="size-4" aria-hidden />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex min-w-0 items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="min-w-0 cursor-pointer truncate text-left text-sm font-medium text-content-primary hover:text-primary-main hover:underline"
              >
                {goal.title}
              </button>
            </PopoverTrigger>
            <GoalDetailsPopoverContent goal={goal} status={<GoalStatusChip goal={goal} />}>
              {goal.todayNote && (
                <div className="rounded-xl bg-surface-2 px-3 py-2 text-xs text-content-secondary">
                  <span className="font-medium text-content-primary">
                    {t('page.todayNote')}{' '}
                  </span>
                  {goal.todayNote}
                </div>
              )}
            </GoalDetailsPopoverContent>
          </Popover>
        </div>

        <div className="flex min-w-0 items-center gap-1.5 text-xs text-content-secondary">
          <span className="truncate">
            {objective ? t('page.objectiveGoal') : t('page.personalGoal')}
          </span>
          <span className="shrink-0" aria-hidden>
            ·
          </span>
          <span className="inline-flex shrink-0 items-center gap-1">
            <VisibilityIcon className="size-3" aria-hidden />
            {visibilityText}
          </span>
          {goal.todayNote && (
            <>
              <span className="shrink-0" aria-hidden>
                ·
              </span>
              <span className="inline-flex min-w-0 items-center gap-1 truncate text-primary-main">
                <MessageSquareText className="size-3 shrink-0" aria-hidden />
                <span className="truncate">{goal.todayNote}</span>
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
