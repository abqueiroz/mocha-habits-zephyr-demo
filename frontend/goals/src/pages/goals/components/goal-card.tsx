import { Button, Checkbox, Chip, ProgressBar, Tooltip, Typography } from '@mocha/design-system'
import type { GoalView } from '@mocha-demo/api-types'
import { formatDate } from '@mocha-demo/i18n'
import { Archive, ArchiveArrowUp, Eye, Lock, Pencil, Trash } from 'lucide-react'
import type { ReactNode } from 'react'
import { cadenceLabel, progressLabel } from '../../../components/goal-caption'
import { goalsText } from '../../../i18n'

/** Why a goal can't be checked today, or until when it runs. */
function availability(goal: GoalView, today: string) {
  if (goal.archivedAt) return goalsText.t('goals.archivedOn', { date: formatDate(goal.archivedAt.slice(0, 10)) })
  if (goal.startDate > today) return goalsText.t('goals.notStarted', { date: formatDate(goal.startDate) })
  if (goal.endDate && goal.endDate < today) return goalsText.t('goals.ended', { date: formatDate(goal.endDate) })
  if (goal.endDate) return goalsText.t('goals.until', { date: formatDate(goal.endDate) })
  return null
}

function Action({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <Tooltip content={label}>
      <Button variant="text" size="icon-sm" onClick={onClick} aria-label={label}>
        {children}
      </Button>
    </Tooltip>
  )
}

export function GoalCard({
  goal,
  today,
  done,
  onToggle,
  onEdit,
  onArchive,
  onRestore,
  onDelete,
}: {
  goal: GoalView
  today: string
  done: boolean
  onToggle: () => void
  onEdit: () => void
  onArchive: () => void
  onRestore: () => void
  onDelete: () => void
}) {
  const t = goalsText.useT()
  const progress = progressLabel(goal)
  const note = availability(goal, today)
  const archived = Boolean(goal.archivedAt)

  return (
    <li className="gl:flex gl:items-start gl:gap-3 gl:rounded-2xl gl:border gl:border-outline-1 gl:bg-surface-1 gl:p-4 gl:max-sm:rounded-xl gl:max-sm:p-3">
      {!archived && (
        <div className="gl:pt-1">
          <Checkbox
            checked={done}
            onCheckedChange={onToggle}
            disabled={!goal.canCheckIn}
            aria-label={t('home.today.check', { title: goal.title })}
          />
        </div>
      )}
      <div className="gl:min-w-0 gl:flex-1">
        <div className="gl:flex gl:flex-wrap gl:items-center gl:gap-2">
          <Typography as="h3" variant="body-1" weight="medium">
            {goal.title}
          </Typography>
          <Chip size="sm" variant="outlined" label={cadenceLabel(goal)} />
          <Chip
            size="sm"
            variant="subtle"
            color={goal.visibility === 'public' ? 'info' : 'default'}
            icon={goal.visibility === 'public' ? <Eye className="gl:size-3" aria-hidden /> : <Lock className="gl:size-3" aria-hidden />}
            label={t(`goals.visibility.${goal.visibility}`)}
          />
        </div>
        {goal.description && (
          <Typography as="p" variant="body-2" color="secondary" className="gl:mt-1 gl:line-clamp-2">
            {goal.description}
          </Typography>
        )}
        {!archived && (
          <div className="gl:mt-3 gl:flex gl:max-w-80 gl:items-center gl:gap-3">
            <ProgressBar
              value={goal.progress.count}
              max={goal.progress.target}
              size="sm"
              className="gl:flex-1"
              aria-label={progress ?? cadenceLabel(goal)}
            />
            <Typography as="span" variant="caption" color="secondary" className="gl:shrink-0 gl:tabular-nums">
              {progress ?? `${goal.progress.count}/${goal.progress.target}`}
            </Typography>
          </div>
        )}
        {note && (
          <Typography as="p" variant="caption" color="secondary" className="gl:mt-2">
            {note}
          </Typography>
        )}
      </div>
      <div className="gl:flex gl:shrink-0 gl:gap-0.5">
        {archived ? (
          <Action label={t('goals.actions.restore', { title: goal.title })} onClick={onRestore}>
            <ArchiveArrowUp aria-hidden />
          </Action>
        ) : (
          <>
            <Action label={t('goals.actions.edit', { title: goal.title })} onClick={onEdit}>
              <Pencil aria-hidden />
            </Action>
            <Action label={t('goals.actions.archive', { title: goal.title })} onClick={onArchive}>
              <Archive aria-hidden />
            </Action>
          </>
        )}
        <Action label={t('goals.actions.delete', { title: goal.title })} onClick={onDelete}>
          <Trash aria-hidden />
        </Action>
      </div>
    </li>
  )
}
