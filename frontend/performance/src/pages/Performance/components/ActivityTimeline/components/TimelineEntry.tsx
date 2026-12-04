import type { ReactNode } from 'react'
import { Typography } from '@mocha/design-system'

interface TimelineEntryProps {
  icon: ReactNode
  title: string
  children: ReactNode
}

/** One event of a month, with a line down to the next. */
export function TimelineEntry({ icon, title, children }: TimelineEntryProps) {
  return (
    <li className="relative flex gap-3 pb-6 before:absolute before:top-9 before:bottom-0 before:left-[17px] before:w-px before:bg-outline-2 last:pb-2 last:before:hidden">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-3 text-text-secondary">
        {icon}
      </span>
      <div className="min-w-0 flex-1 pt-1.5">
        <Typography as="h3" variant="body-1" weight="medium">
          {title}
        </Typography>
        <ul className="mt-2 flex flex-col gap-2">{children}</ul>
      </div>
    </li>
  )
}
