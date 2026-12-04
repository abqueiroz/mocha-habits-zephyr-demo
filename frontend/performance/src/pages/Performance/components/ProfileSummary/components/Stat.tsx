import type { ComponentType } from 'react'
import { Typography } from '@mocha/design-system'

type StatTone = 'primary' | 'warning' | 'success' | 'info' | 'neutral'

const TONE_CLASS: Record<StatTone, string> = {
  primary: 'bg-primary-subtle/25 text-primary-main',
  warning: 'bg-warning-subtle/60 text-warning-bold',
  success: 'bg-success-subtle/60 text-success-bold',
  info: 'bg-info-subtle/60 text-info-bold',
  neutral: 'bg-surface-3 text-content-secondary',
}

interface StatProps {
  icon: ComponentType<{ className?: string }>
  tone?: StatTone
  label: string
  value: string
}

/** One line of the summary's stats list (a `<dt>`/`<dd>` pair). */
export function Stat({ icon: Icon, tone = 'neutral', label, value }: StatProps) {
  return (
    <div className="flex items-center justify-between gap-2.5 rounded-xl bg-surface-2/40 px-2.5 py-2 transition-colors hover:bg-surface-2/80">
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className={`flex size-7 shrink-0 items-center justify-center rounded-lg ${TONE_CLASS[tone]}`}
          aria-hidden
        >
          <Icon className="size-3.5" />
        </span>
        <Typography as="dt" variant="caption" color="secondary" className="truncate">
          {label}
        </Typography>
      </div>
      <Typography as="dd" variant="body-2" weight="semibold" className="shrink-0 tabular-nums">
        {value}
      </Typography>
    </div>
  )
}
