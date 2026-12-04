import { Typography } from '@mocha/design-system'
import { CheckCircle2, History, Target } from 'lucide-react'
import { useT } from '@mocha-demo/messages'

/** Step 2: simple goals, goals with a numeric target, and logging yesterday. */
export function GoalsStep() {
  const t = useT('onboarding')

  return (
    <div className="flex flex-col gap-3.5">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-2 rounded-xl border border-outline-1 bg-surface-2/40 p-4">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-success-subtle text-success-bold">
              <CheckCircle2 className="size-4" />
            </span>
            <div>
              <Typography as="p" variant="body-2" weight="semibold">
                {t('goals.simple')}
              </Typography>
              <Typography as="p" variant="caption" color="secondary">
                {t('goals.simplePeriods')}
              </Typography>
            </div>
          </div>
          <Typography as="p" variant="caption" color="secondary">
            {t('goals.simpleText')}
          </Typography>
        </div>

        <div className="flex flex-col gap-2 rounded-xl border border-primary-main/40 bg-primary-subtle/20 p-4">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary-subtle text-primary-main">
              <Target className="size-4" />
            </span>
            <div>
              <Typography as="p" variant="body-2" weight="semibold">
                {t('goals.objective')}
              </Typography>
              <Typography as="p" variant="caption" color="secondary">
                {t('goals.objectiveUnits')}
              </Typography>
            </div>
          </div>
          <Typography as="p" variant="caption" color="secondary">
            {t('goals.objectiveText')}
          </Typography>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-outline-1 bg-surface-2/30 p-3.5">
        <History className="mt-0.5 size-4 shrink-0 text-warning-bold" />
        <div>
          <Typography as="p" variant="body-2" weight="medium">
            {t('goals.grace')}
          </Typography>
          <Typography as="p" variant="caption" color="secondary">
            {t('goals.graceText')}
          </Typography>
        </div>
      </div>
    </div>
  )
}
