import { Typography } from '@mocha/design-system'
import { CheckCircle2, Sparkles, Zap } from 'lucide-react'
import { useT } from '@mocha-demo/messages'

/** Step 1: points, the daily bonus and the activity graph. */
export function WelcomeStep() {
  const t = useT('onboarding')

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5 rounded-xl border border-outline-1 bg-surface-2/40 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-primary-main">
              {t('welcome.pointsTag')}
            </span>
            <CheckCircle2 className="size-4 text-success-main" />
          </div>
          <Typography as="p" variant="body-2" weight="semibold">
            {t('welcome.checkIn')}
          </Typography>
          <Typography as="p" variant="caption" color="secondary">
            {t('welcome.checkInText')}
          </Typography>
        </div>

        <div className="flex flex-col gap-1.5 rounded-xl border border-outline-1 bg-surface-2/40 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-warning-bold">
              {t('welcome.bonusTag')}
            </span>
            <Sparkles className="size-4 text-warning-bold" />
          </div>
          <Typography as="p" variant="body-2" weight="semibold">
            {t('welcome.bonus')}
          </Typography>
          <Typography as="p" variant="caption" color="secondary">
            {t('welcome.bonusText')}
          </Typography>
        </div>

        <div className="flex flex-col gap-1.5 rounded-xl border border-outline-1 bg-surface-2/40 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-info-bold">
              {t('welcome.weeksTag')}
            </span>
            <Zap className="size-4 text-info-bold" />
          </div>
          <Typography as="p" variant="body-2" weight="semibold">
            {t('welcome.heatmap')}
          </Typography>
          <Typography as="p" variant="caption" color="secondary">
            {t('welcome.heatmapText')}
          </Typography>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-outline-1 bg-surface-2/25 p-3.5">
        <div className="min-w-0">
          <Typography as="p" variant="body-2" weight="medium">
            {t('welcome.intensity')}
          </Typography>
          <Typography as="p" variant="caption" color="secondary">
            {t('welcome.intensityText')}
          </Typography>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="size-4 rounded-[3px] bg-heat-0" />
          <span className="size-4 rounded-[3px] bg-heat-1" />
          <span className="size-4 rounded-[3px] bg-heat-2" />
          <span className="size-4 rounded-[3px] bg-heat-3" />
          <span className="size-4 rounded-[3px] bg-heat-4" />
        </div>
      </div>
    </div>
  )
}
