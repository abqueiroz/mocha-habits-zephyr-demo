import { Chip } from '@mocha/design-system'
import { TrendingUp } from 'lucide-react'
import { FormDialog } from '@mocha-demo/ui'
import { useT } from '@mocha-demo/messages'
import type { Goal } from '@mocha-demo/api-types'
import { GoalProgressForm } from './components/GoalProgressForm'

export interface GoalProgressDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  goal?: Goal
  /** Logs the progress on this day (yesterday) instead of today. */
  date?: string
}

export function GoalProgressDialog({
  open,
  onOpenChange,
  goal,
  date,
}: GoalProgressDialogProps) {
  const t = useT('goals')
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      icon={TrendingUp}
      badge={
        date ? (
          <Chip
            size="sm"
            variant="subtle"
            color="warning"
            label={t('progress.yesterdayBadge')}
          />
        ) : undefined
      }
      title={goal ? t('progress.titleFor', { title: goal.title }) : t('progress.title')}
      description={date ? t('progress.descriptionYesterday') : t('progress.description')}
    >
      {open && goal?.objective && (
        <GoalProgressForm
          goal={goal}
          date={date}
          onClose={() => onOpenChange(false)}
        />
      )}
    </FormDialog>
  )
}
