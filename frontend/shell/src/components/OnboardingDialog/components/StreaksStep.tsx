import { Typography } from '@mocha/design-system'
import { Flame, Shield } from 'lucide-react'
import { useT } from '@mocha-demo/messages'

/** Step 3: streaks and the shields that protect them. */
export function StreaksStep() {
  const t = useT('onboarding')

  return (
    <div className="flex flex-col gap-3.5">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-2 rounded-xl border border-outline-1 bg-surface-2/40 p-4">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-warning-subtle text-warning-bold">
              <Flame className="size-4" />
            </span>
            <Typography as="p" variant="body-2" weight="semibold">
              {t('streaks.streak')}
            </Typography>
          </div>
          <Typography as="p" variant="caption" color="secondary">
            {t('streaks.streakText')}
          </Typography>
        </div>

        <div className="flex flex-col gap-2 rounded-xl border border-outline-1 bg-surface-2/40 p-4">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-info-subtle text-info-bold">
              <Shield className="size-4" />
            </span>
            <Typography as="p" variant="body-2" weight="semibold">
              {t('streaks.shields')}
            </Typography>
          </div>
          <Typography as="p" variant="caption" color="secondary">
            {t('streaks.shieldsText')}
          </Typography>
        </div>
      </div>

      <div className="rounded-xl border border-outline-1 bg-surface-2/25 p-3.5">
        <Typography as="p" variant="caption" color="secondary">
          💡 <strong className="text-content-primary">{t('streaks.tip')}</strong>{' '}
          {t('streaks.tipText')}
        </Typography>
      </div>
    </div>
  )
}
