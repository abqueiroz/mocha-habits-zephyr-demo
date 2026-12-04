// From Mocha Habits (frontend/src/features/goals/goal-dialog.tsx), without
// challenge goals (whose schedule the challenge owns).
import { Chip } from '@mocha/design-system'
import { ListChecks, Target } from 'lucide-react'
import { FormDialog } from '@mocha-demo/ui'
import { useT } from '@mocha-demo/messages'
import type { Goal } from '@mocha-demo/api-types'
import { GoalForm } from './components/GoalForm'

export interface GoalDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The goal to edit. Without it, the dialog creates a new one. */
  goal?: Goal
}

export function GoalDialog({ open, onOpenChange, goal }: GoalDialogProps) {
  const t = useT('goals')
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      icon={goal?.objective ? Target : ListChecks}
      badge={
        goal?.archivedAt ? (
          <Chip size="sm" variant="subtle" color="default" label={t('dialog.archived')} />
        ) : undefined
      }
      title={goal ? t('dialog.editTitle') : t('dialog.newTitle')}
      description={t('dialog.description')}
    >
      {open && <GoalForm goal={goal} onClose={() => onOpenChange(false)} />}
    </FormDialog>
  )
}
