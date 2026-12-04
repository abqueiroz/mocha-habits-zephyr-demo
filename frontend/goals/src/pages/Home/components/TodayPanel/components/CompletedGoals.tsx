import type { ReactNode } from 'react'
import { Typography } from '@mocha/design-system'
import { CheckCircle2, ChevronDown } from 'lucide-react'
import { useT } from '@mocha-demo/messages'

interface CompletedGoalsProps {
  count: number
  expanded: boolean
  onToggle: () => void
  children: ReactNode
}

/** The goals already done today or this period, folded away. */
export function CompletedGoals({ count, expanded, onToggle, children }: CompletedGoalsProps) {
  const t = useT('home')

  return (
    <div className="rounded-xl border border-outline-1/80 bg-surface-2/30">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-surface-2/60"
      >
        <div className="flex items-center gap-2">
          <CheckCircle2
            className="size-4 text-success-bold"
            aria-hidden
          />
          <Typography as="span" variant="body-2" weight="medium">
            {t('today.completed', { count })}
          </Typography>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-content-secondary">
          <span>{expanded ? t('today.hide') : t('today.show')}</span>
          <ChevronDown
            className={`size-4 transition-transform duration-200 ${
              expanded ? 'rotate-180' : ''
            }`}
            aria-hidden
          />
        </div>
      </button>

      {expanded && (
        <ul className="flex flex-col gap-2 border-t border-outline-1/70 p-3">
          {children}
        </ul>
      )}
    </div>
  )
}
