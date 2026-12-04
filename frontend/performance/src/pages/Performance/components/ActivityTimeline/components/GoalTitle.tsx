import { Typography } from '@mocha/design-system'
import { Lock } from 'lucide-react'
import { useT } from '@mocha-demo/messages'
import type { Visibility } from '@mocha-demo/api-types'

export function GoalTitle({ title, visibility }: { title: string; visibility: Visibility }) {
  const t = useT('profile')
  return (
    <Typography as="span" variant="body-2" className="flex min-w-0 items-center gap-1.5">
      {visibility === 'private' && (
        <Lock className="size-3.5 shrink-0 text-text-secondary" aria-label={t('timeline.privateGoal')} />
      )}
      <span className="truncate">{title}</span>
    </Typography>
  )
}
