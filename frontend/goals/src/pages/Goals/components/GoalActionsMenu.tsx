import type { ReactNode } from 'react'
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Tooltip,
} from '@mocha/design-system'
import {
  Archive,
  ArchiveRestore,
  Check,
  History,
  MoreHorizontal,
  Pencil,
  RotateCcw,
  TrendingUp,
} from 'lucide-react'
import { useT } from '@mocha-demo/messages'
import type { Goal } from '@mocha-demo/api-types'

interface GoalActionsMenuProps {
  goal: Goal
  /** Its check-in is on its way to the server. */
  checkInPending: boolean
  restoring: boolean
  onRestore: () => void
  onArchive: () => void
  onEdit: () => void
  /** Opens the progress dialog (goals with a numeric target). */
  onAdvance: () => void
  /** Checks or unchecks today. */
  onToggleToday: () => void
  onLogYesterday: () => void
}

/**
 * The row's "more" menu. Its first item is the one action that fits the goal
 * now: restore, log progress, complete or undo.
 */
export function GoalActionsMenu({
  goal,
  checkInPending,
  restoring,
  onRestore,
  onArchive,
  onEdit,
  onAdvance,
  onToggleToday,
  onLogYesterday,
}: GoalActionsMenuProps) {
  const t = useT('goals')
  const isArchived = Boolean(goal.archivedAt)
  const canUndo = goal.canCheckIn && !goal.objective && goal.doneToday
  const canComplete =
    goal.canCheckIn &&
    !goal.objective &&
    !goal.doneToday &&
    !goal.progress.completed
  const canAdvance = goal.canCheckIn && Boolean(goal.objective)
  const canLogYesterday =
    !isArchived && goal.canCheckInYesterday && !goal.doneToday

  let primary: ReactNode = null
  if (isArchived) {
    primary = (
      <DropdownMenuItem disabled={restoring} onClick={onRestore}>
        <ArchiveRestore className="size-4" aria-hidden />
        {t('page.actions.restore')}
      </DropdownMenuItem>
    )
  } else if (canAdvance) {
    primary = (
      <DropdownMenuItem onClick={onAdvance}>
        <TrendingUp className="size-4" aria-hidden />
        {t('page.actions.advance')}
      </DropdownMenuItem>
    )
  } else if (canComplete) {
    primary = (
      <DropdownMenuItem disabled={checkInPending} onClick={onToggleToday}>
        <Check className="size-4" aria-hidden />
        {t('page.actions.complete')}
      </DropdownMenuItem>
    )
  } else if (canUndo) {
    primary = (
      <DropdownMenuItem disabled={checkInPending} onClick={onToggleToday}>
        <RotateCcw className="size-4" aria-hidden />
        {t('page.actions.undo')}
      </DropdownMenuItem>
    )
  }

  return (
    <div className="flex items-center justify-end">
      <DropdownMenu>
        <Tooltip content={t('page.actions.more')}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="text"
              size="icon-sm"
              aria-label={t('page.actions.moreFor', { title: goal.title })}
            >
              <MoreHorizontal aria-hidden />
            </Button>
          </DropdownMenuTrigger>
        </Tooltip>
        {/* The DS sets `border` with no color, so it takes the dark text color. */}
        <DropdownMenuContent align="end" className="border-outline-1">
          {primary && (
            <>
              {primary}
              <DropdownMenuSeparator />
            </>
          )}
          {canLogYesterday && (
            <>
              <DropdownMenuItem disabled={checkInPending} onClick={onLogYesterday}>
                <History className="size-4" aria-hidden />
                {t('page.actions.logYesterday')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuItem onClick={onEdit}>
            <Pencil className="size-4" aria-hidden />
            {t('page.actions.edit')}
          </DropdownMenuItem>
          {!isArchived && (
            <DropdownMenuItem onClick={onArchive}>
              <Archive className="size-4" aria-hidden />
              {t('page.actions.archive')}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
