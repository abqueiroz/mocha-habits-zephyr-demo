import { Chip, DialogDescription, DialogHeader, DialogTitle } from '@mocha/design-system'
import { useT } from '@mocha-demo/messages'
import { STEPS, type OnboardingStep } from '../constants'

interface OnboardingHeaderProps {
  firstName: string
  step: number
  current: OnboardingStep
  onStepClick: (step: number) => void
}

/** The step's icon, title and subtitle, and the step progress bar. */
export function OnboardingHeader({ firstName, step, current, onStepClick }: OnboardingHeaderProps) {
  const t = useT('onboarding')
  const StepIcon = current.icon

  return (
    <DialogHeader
      bordered
      className="shrink-0 bg-surface-2/45 px-6 py-5 sm:px-7"
    >
      <div className="flex items-start gap-3.5 pr-6">
        <span
          className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-subtle/40 text-primary-main ring-1 ring-primary-main/25"
          aria-hidden
        >
          <StepIcon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <Chip
              size="sm"
              variant="subtle"
              color="info"
              label={t(`steps.${current.id}.badge`)}
            />
            <span className="text-xs text-content-secondary">
              {t('hello', { name: firstName })}
            </span>
          </div>
          <DialogTitle>{t(`steps.${current.id}.title`)}</DialogTitle>
          <DialogDescription className="mt-1">
            {t(`steps.${current.id}.subtitle`)}
          </DialogDescription>
        </div>
      </div>

      {/* Step progress indicator */}
      <div
        className="mt-4 grid grid-cols-4 gap-1.5"
        role="tablist"
        aria-label={t('stepsAria')}
      >
        {STEPS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={idx === step}
            aria-label={t('goToStep', { number: idx + 1, title: t(`steps.${item.id}.title`) })}
            onClick={() => onStepClick(idx)}
            className={`h-1.5 cursor-pointer rounded-full transition-all ${
              idx === step
                ? 'bg-primary-main'
                : idx < step
                  ? 'bg-primary-main/45'
                  : 'bg-surface-3'
            }`}
          />
        ))}
      </div>
    </DialogHeader>
  )
}
