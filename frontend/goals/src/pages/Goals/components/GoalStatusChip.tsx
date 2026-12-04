import { Chip } from '@mocha/design-system'
import { useT } from '@mocha-demo/messages'
import type { Goal } from '@mocha-demo/api-types'

export function GoalStatusChip({ goal }: { goal: Goal }) {
  const t = useT('goals')
  if (goal.archivedAt) {
    return (
      <Chip size="sm" variant="subtle" color="default" label={t('page.chip.archived')} />
    )
  }
  if (!goal.canCheckIn) {
    return (
      <Chip size="sm" variant="subtle" color="default" label={t('page.chip.outOfRange')} />
    )
  }
  if (goal.objective && goal.objective.remaining === 0) {
    return (
      <Chip size="sm" variant="subtle" color="success" label={t('page.chip.completed')} />
    )
  }
  if (goal.doneToday) {
    return (
      <Chip size="sm" variant="subtle" color="success" label={t('page.chip.done')} />
    )
  }
  if (goal.objective && goal.objective.todayDone > 0) {
    return (
      <Chip size="sm" variant="subtle" color="warning" label={t('page.chip.advancing')} />
    )
  }
  if (goal.progress.completed) {
    return (
      <Chip size="sm" variant="subtle" color="success" label={t('page.chip.periodOk')} />
    )
  }
  return <Chip size="sm" variant="subtle" color="warning" label={t('page.chip.pending')} />
}
