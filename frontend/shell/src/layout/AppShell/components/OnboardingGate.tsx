import { lazy, Suspense, useState } from 'react'
import { useSessionUser } from '@mocha-demo/api-client'
import { useOnboardingState } from '@mocha-demo/state'

/**
 * The tour is seen once per person, so its code (texts, presets, layout) is
 * only downloaded when it is about to open: on the first visit, or from
 * "How it works".
 */
const OnboardingDialog = lazy(async () => ({
  default: (await import('../../../components/OnboardingDialog')).OnboardingDialog,
}))

export function OnboardingGate() {
  const user = useSessionUser()
  const { isOpen } = useOnboardingState(user.publicId)
  // Once opened it stays mounted, so closing can play its exit animation.
  const [requested, setRequested] = useState(isOpen)
  if (isOpen && !requested) setRequested(true)
  if (!requested) return null
  return (
    <Suspense fallback={null}>
      <OnboardingDialog />
    </Suspense>
  )
}
