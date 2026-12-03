// From Mocha Habits (frontend/src/components/page-state.tsx)
import type { ReactNode } from 'react'
import { Button, State, type StateProps } from '@mocha/design-system'
import { RotateCcw } from 'lucide-react'
import { common, translateMessage } from '@mocha-demo/i18n'

interface PageStateProps {
  state: StateProps['state']
  title: string
  description: string
  /** Buttons that get the person out of this state, such as creating the first item. */
  actions?: ReactNode
  className?: string
}

/** The design system's state illustration, with the actions that resolve it. */
export function PageState({ actions, className = '', ...props }: PageStateProps) {
  return (
    <div className={`flex flex-col items-center gap-5 py-6 ${className}`}>
      <State {...props} />
      {actions && (
        <div className="flex flex-wrap items-center justify-center gap-2">{actions}</div>
      )}
    </div>
  )
}

/** A failed load, with a retry that refetches instead of reloading the page. */
export function ErrorState({
  title,
  description,
  onRetry,
  retrying = false,
}: {
  title: string
  description?: string
  onRetry: () => unknown
  retrying?: boolean
}) {
  const t = common.useT()
  return (
    <PageState
      state="error"
      title={title}
      description={description ?? translateMessage(undefined)}
      actions={
        <Button
          variant="outlined-secondary"
          loading={retrying}
          leftIcon={<RotateCcw className="size-4" aria-hidden />}
          onClick={() => onRetry()}
        >
          {t('actions.retry')}
        </Button>
      }
    />
  )
}
