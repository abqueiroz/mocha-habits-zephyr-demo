// From Mocha Habits (frontend/src/features/auth/auth-layout.tsx), without the
// language switch: the demo speaks English only.
import type { ReactNode } from 'react'
import { MochaIcon, Typography } from '@mocha/design-system'

interface AuthLayoutProps {
  title: string
  description: ReactNode
  children?: ReactNode
}

/** The frame of every page that works without a session. */
export function AuthLayout({ title, description, children }: AuthLayoutProps) {
  return (
    <main className="relative grid min-h-dvh place-items-center bg-surface-2 p-4 pb-safe max-sm:items-start max-sm:bg-surface-1 max-sm:pt-[max(3.5rem,env(safe-area-inset-top))]">
      {/* The card frame only appears once there is a wall around it. */}
      <div className="w-full max-w-sm rounded-2xl bg-surface-1 p-8 shadow-card-main max-sm:p-4 max-sm:shadow-none">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <MochaIcon name="MochaIcon" className="size-12 text-primary-main" />
          <Typography as="h1" variant="h1" className="text-center text-balance">
            {title}
          </Typography>
          <Typography as="p" variant="body-2" color="secondary" className="text-center text-balance wrap-anywhere">
            {description}
          </Typography>
        </div>
        {children}
      </div>
    </main>
  )
}
