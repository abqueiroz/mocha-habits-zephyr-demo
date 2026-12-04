import type { ReactNode } from 'react'
import { Typography } from '@mocha/design-system'
import type { LucideIcon } from 'lucide-react'

interface SettingsCardProps {
  icon: LucideIcon
  title: string
  description?: string
  children: ReactNode
}

export function SettingsCard({ icon: Icon, title, description, children }: SettingsCardProps) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-outline-1 bg-surface-1 p-5 shadow-xs sm:p-6">
      <div className="flex items-start gap-3">
        <span
          className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-subtle/30 text-primary-main ring-1 ring-primary-main/15"
          aria-hidden
        >
          <Icon className="size-4.5" />
        </span>
        <div className="min-w-0">
          <Typography as="h2" variant="h3">
            {title}
          </Typography>
          {description && (
            <Typography as="p" variant="body-2" color="secondary" className="mt-0.5">
              {description}
            </Typography>
          )}
        </div>
      </div>
      {children}
    </section>
  )
}
