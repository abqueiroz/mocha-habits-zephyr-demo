import { Button, DialogFooter } from '@mocha/design-system'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { useT } from '@mocha-demo/messages'

interface OnboardingFooterProps {
  step: number
  isLastStep: boolean
  selectedCount: number
  creating: boolean
  onBack: () => void
  onNext: () => void
  onFinish: () => void
}

/** Back (or skip on the first step), and next (or finish on the last). */
export function OnboardingFooter({
  step,
  isLastStep,
  selectedCount,
  creating,
  onBack,
  onNext,
  onFinish,
}: OnboardingFooterProps) {
  const t = useT('onboarding')

  return (
    <DialogFooter
      bordered
      className="shrink-0 flex-row flex-wrap items-center justify-between gap-3 bg-surface-2/30 px-6 py-4 sm:justify-between sm:px-7"
    >
      <div>
        {step > 0 ? (
          <Button
            type="button"
            variant="text"
            size="sm"
            leftIcon={<ArrowLeft className="size-4" aria-hidden />}
            onClick={onBack}
          >
            {t('previous')}
          </Button>
        ) : (
          <Button
            type="button"
            variant="text"
            size="sm"
            onClick={onFinish}
          >
            {t('skip')}
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2">
        {!isLastStep ? (
          <Button
            type="button"
            size="sm"
            rightIcon={<ArrowRight className="size-4" aria-hidden />}
            onClick={onNext}
          >
            {t('next')}
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            loading={creating}
            leftIcon={<Check className="size-4" aria-hidden />}
            onClick={onFinish}
          >
            {selectedCount > 0
              ? t('createAndStart', { count: selectedCount })
              : t('start_action')}
          </Button>
        )}
      </div>
    </DialogFooter>
  )
}
