import { Button, Checkbox } from '@mocha/design-system'
import { TrendingUp } from 'lucide-react'
import { useT } from '@mocha-demo/messages'
import type { Goal } from '@mocha-demo/api-types'
import { GoalRow } from '../../../../../components'
import { periodDone } from '../utils/periodDone'
import { QuickNotePopover } from './QuickNotePopover'

interface TodayGoalItemProps {
  goal: Goal
  /** Its check-in is on its way to the server. */
  checkInPending: boolean
  onCheckChange: () => void
  onCompleteWithNote: (note: string) => void
  onAdvance: () => void
}

/** A goal in today's checklist: its checkbox, and a note or "log progress" button. */
export function TodayGoalItem({
  goal,
  checkInPending,
  onCheckChange,
  onCompleteWithNote,
  onAdvance,
}: TodayGoalItemProps) {
  const t = useT('home')
  const isPeriodDone = periodDone(goal)

  return (
    <GoalRow
      goal={goal}
      leading={
        <Checkbox
          checked={goal.doneToday || goal.progress.completed}
          disabled={checkInPending || isPeriodDone}
          title={isPeriodDone ? t('today.periodDone') : undefined}
          aria-label={t('today.complete', { title: goal.title })}
          onCheckedChange={onCheckChange}
        />
      }
      actions={
        <div className="flex items-center gap-1">
          {!goal.objective && !isPeriodDone && (
            <QuickNotePopover goal={goal} onSave={onCompleteWithNote} />
          )}
          {goal.objective && !isPeriodDone && (
            <Button
              variant="text"
              size="sm"
              aria-label={t('today.advanceIn', { title: goal.title })}
              leftIcon={<TrendingUp className="size-4" aria-hidden />}
              onClick={onAdvance}
            >
              <span className="hidden sm:inline">{t('today.advance')}</span>
            </Button>
          )}
        </div>
      }
    />
  )
}
