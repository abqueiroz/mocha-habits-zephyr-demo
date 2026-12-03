// From Mocha Habits (frontend/src/components/stat-card.tsx)
import type { ReactNode } from 'react'
import { Typography } from '@mocha/design-system'
import type { LucideIcon } from 'lucide-react'

export type StatTone = 'primary' | 'success' | 'warning' | 'info' | 'neutral'

const TONE: Record<StatTone, string> = {
  primary: 'bg-primary-subtle/35 text-primary-main ring-1 ring-primary-main/15',
  success: 'bg-success-subtle/80 text-success-bold ring-1 ring-success-bold/15',
  warning: 'bg-warning-subtle/80 text-warning-bold ring-1 ring-warning-bold/15',
  info: 'bg-info-subtle/80 text-info-bold ring-1 ring-info-bold/15',
  neutral: 'bg-surface-3 text-content-secondary ring-1 ring-outline-1',
}

const ACCENT_BAR: Record<StatTone, string> = {
  primary: 'bg-primary-main',
  success: 'bg-success-bold',
  warning: 'bg-warning-bold',
  info: 'bg-info-bold',
  neutral: 'bg-outline-2',
}

interface StatCardProps {
  label: string
  icon: LucideIcon
  tone?: StatTone
  /** The number the card is about. Short: it never wraps. */
  value: ReactNode
  /** Beside the value: a status chip or a short caption that gives it context. */
  trailing?: ReactNode
  /** Pushes `trailing` to the card's far end, for a control such as a switch. */
  trailingAtEnd?: boolean
  /** Below the value: a progress bar or a longer caption. */
  footer?: ReactNode
  /** Turns the card into a filter toggle. */
  onClick?: () => void
  /** Whether the filter this card toggles is applied. */
  selected?: boolean
}

/**
 * The metric card shared by every page. Same anatomy everywhere: label and
 * icon on top, then the value at the same height in every card of a row, and
 * an optional footer at the bottom.
 */
export function StatCard({
  label,
  icon: Icon,
  tone = 'neutral',
  value,
  trailing,
  trailingAtEnd = false,
  footer,
  onClick,
  selected = false,
}: StatCardProps) {
  const content = (
    <>
      {/* w-full: iOS Safari does not stretch a button's flex rows, which left the icon mid-card. */}
      <div className="flex w-full items-start justify-between gap-2.5">
        <Typography
          as="span"
          variant="caption"
          weight="medium"
          color="secondary"
          className="line-clamp-2 pt-0.5"
        >
          {label}
        </Typography>
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-xl max-sm:size-7 max-sm:rounded-lg transition-transform duration-200 group-hover:scale-105 ${TONE[tone]}`}
          aria-hidden
        >
          <Icon className="size-4 max-sm:size-3.5" />
        </span>
      </div>
      {/* The trailing caption sits right beside the value; a control goes to the far end. */}
      <div className="flex w-full min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="typo-h2 whitespace-nowrap leading-none font-bold tracking-tight text-content-primary tabular-nums">
          {value}
        </span>
        {trailing && (
          <span className={`flex min-w-0 truncate ${trailingAtEnd ? 'ml-auto self-center' : ''}`}>
            {trailing}
          </span>
        )}
      </div>
      {/* The footer sinks to the bottom, so values line up across a row of cards. */}
      {footer && <div className="mt-auto flex w-full min-w-0 flex-col pt-0.5">{footer}</div>}
    </>
  )

  const base =
    'group relative flex min-h-[116px] min-w-0 flex-col gap-3 overflow-hidden rounded-2xl border p-4.5 text-left max-sm:min-h-[92px] max-sm:gap-2 max-sm:rounded-xl max-sm:p-3'

  if (!onClick) {
    return (
      <div className={`${base} border-outline-1 bg-surface-1`}>
        {content}
      </div>
    )
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`${base} cursor-pointer transition-[border-color,background-color,box-shadow,transform] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-level-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-main active:translate-y-0 ${
        selected
          ? 'border-primary-main bg-primary-subtle/15 ring-1 ring-primary-main/30'
          : 'border-outline-1 bg-surface-1 hover:border-outline-2 hover:bg-surface-2/30'
      }`}
    >
      {selected && (
        <span
          aria-hidden
          className={`absolute inset-x-0 top-0 h-1 ${ACCENT_BAR[tone]}`}
        />
      )}
      {content}
    </button>
  )
}

/** A caption for a card's `trailing` or `footer` slot. Long footers can wrap. */
export function StatHint({ children, wrap = false }: { children: ReactNode; wrap?: boolean }) {
  return (
    <Typography
      as="span"
      variant="caption"
      color="secondary"
      className={wrap ? 'line-clamp-2' : 'truncate'}
    >
      {children}
    </Typography>
  )
}
