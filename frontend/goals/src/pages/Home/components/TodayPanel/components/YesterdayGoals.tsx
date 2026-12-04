import { Button, Chip, Typography } from '@mocha/design-system'
import { ChevronDown, History } from 'lucide-react'
import { useT } from '@mocha-demo/messages'
import type { Goal } from '@mocha-demo/api-types'

interface YesterdayGoalsProps {
  goals: Goal[]
  expanded: boolean
  onToggle: () => void
  pending: Set<string>
  onComplete: (goal: Goal) => void
}

/** The goals that can still be checked in for yesterday. */
export function YesterdayGoals({ goals, expanded, onToggle, pending, onComplete }: YesterdayGoalsProps) {
  const t = useT('home')

  return (
    <div className="rounded-xl border border-outline-1 bg-surface-2/40">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-surface-2/70"
      >
        <div className="flex items-center gap-2">
          <History className="size-4 text-warning-bold" aria-hidden />
          <Typography as="span" variant="body-2" weight="medium">
            {t('today.yesterday')}
          </Typography>
          <Chip
            size="sm"
            variant="subtle"
            color="warning"
            label={t('today.available', { count: goals.length })}
          />
        </div>
        <ChevronDown
          className={`size-4 text-content-secondary transition-transform duration-200 ${
            expanded ? 'rotate-180' : ''
          }`}
          aria-hidden
        />
      </button>

      {expanded && (
        <div className="flex flex-col gap-2.5 border-t border-outline-1/70 p-3.5">
          <Typography as="p" variant="caption" color="secondary">
            {t('today.yesterdayHint')}
          </Typography>
          <div className="flex flex-wrap gap-2">
            {goals.map((goal) => (
              <Button
                key={goal.id}
                size="sm"
                variant="outlined-secondary"
                className="max-w-full"
                title={t('today.completeYesterday', { title: goal.title })}
                disabled={pending.has(goal.id)}
                leftIcon={<History className="size-3.5" aria-hidden />}
                onClick={() => onComplete(goal)}
              >
                <span className="truncate">{t('today.completeQuoted', { title: goal.title })}</span>
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
