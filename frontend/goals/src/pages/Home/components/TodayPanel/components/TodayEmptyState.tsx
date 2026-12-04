import { Button, Typography } from '@mocha/design-system'
import { HelpCircle, Plus } from 'lucide-react'
import { useT } from '@mocha-demo/messages'
import { openOnboardingTour } from '@mocha-demo/state'

/** No goal to check in today: create the first one, or take the tour. */
export function TodayEmptyState({ onCreate }: { onCreate: () => void }) {
  const t = useT('home')

  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-outline-1 bg-surface-2/30 p-6 text-center">
      <Typography as="p" variant="body-2" color="secondary">
        {t('today.emptyText')}
      </Typography>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          size="sm"
          leftIcon={<Plus className="size-4" aria-hidden />}
          onClick={onCreate}
        >
          {t('today.createFirst')}
        </Button>
        <Button
          size="sm"
          variant="outlined-secondary"
          leftIcon={<HelpCircle className="size-4" aria-hidden />}
          onClick={openOnboardingTour}
        >
          {t('today.seeHow')}
        </Button>
      </div>
    </div>
  )
}
