import { Typography } from '@mocha/design-system'
import type { ReactNode } from 'react'

/**
 * A page section: Mocha's flat panel (border, no shadow), with an optional
 * title row. The design system's Card is a content card (image, subhead,
 * menu), not a container, so pages in Mocha write this markup inline; here
 * it is shared by three apps.
 */
export function SectionCard({
  title,
  description,
  actions,
  children,
  className = '',
}: {
  title?: string
  description?: string
  actions?: ReactNode
  children?: ReactNode
  className?: string
}) {
  return (
    <section className={`flex flex-col gap-4 rounded-2xl border border-outline-1 bg-surface-1 p-4 sm:p-5 ${className}`}>
      {title && (
        <div className="flex items-start justify-between gap-3">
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
          {actions}
        </div>
      )}
      {children}
    </section>
  )
}
