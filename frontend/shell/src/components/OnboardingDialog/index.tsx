// From Mocha Habits (frontend/src/features/onboarding/onboarding-dialog.tsx),
// without the "social" step: reminders, challenges and Explore are not part
// of this demo.
import { Dialog, DialogContent } from '@mocha/design-system'
import { GoalsStep } from './components/GoalsStep'
import { OnboardingFooter } from './components/OnboardingFooter'
import { OnboardingHeader } from './components/OnboardingHeader'
import { StartStep } from './components/StartStep'
import { StreaksStep } from './components/StreaksStep'
import { WelcomeStep } from './components/WelcomeStep'
import { useOnboarding } from './hooks/useOnboarding'

export function OnboardingDialog() {
  const {
    firstName,
    isOpen,
    step,
    current,
    isLastStep,
    goTo,
    goBack,
    goNext,
    selectedStarters,
    toggleStarter,
    creating,
    handleFinish,
    handleOpenChange,
  } = useOnboarding()

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange} size="lg">
      <DialogContent
        size="lg"
        className="max-h-[min(90vh,760px)] gap-0 overflow-hidden rounded-2xl border border-outline-1 p-0 shadow-level-3"
      >
        <OnboardingHeader
          firstName={firstName}
          step={step}
          current={current}
          onStepClick={goTo}
        />

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-5 sm:px-7">
          {step === 0 && <WelcomeStep />}
          {step === 1 && <GoalsStep />}
          {step === 2 && <StreaksStep />}
          {step === 3 && <StartStep selected={selectedStarters} onToggle={toggleStarter} />}
        </div>

        <OnboardingFooter
          step={step}
          isLastStep={isLastStep}
          selectedCount={selectedStarters.length}
          creating={creating}
          onBack={goBack}
          onNext={goNext}
          onFinish={handleFinish}
        />
      </DialogContent>
    </Dialog>
  )
}
