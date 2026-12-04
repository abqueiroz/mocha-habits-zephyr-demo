import { useState } from 'react'
import { api, queryClient, useSessionUser } from '@mocha-demo/api-client'
import { useT } from '@mocha-demo/messages'
import { useOnboardingState } from '@mocha-demo/state'
import { STEPS, starterPresets } from '../constants'

/** The tour's step, the starter goals picked, and creating them at the end. */
export function useOnboarding() {
  const user = useSessionUser()
  const { isOpen, close } = useOnboardingState(user.publicId)
  const t = useT('onboarding')

  const [step, setStep] = useState(0)
  const [selectedStarters, setSelectedStarters] = useState<string[]>([])
  const [creating, setCreating] = useState(false)

  const toggleStarter = (id: string) => {
    setSelectedStarters((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const handleFinish = async () => {
    if (selectedStarters.length > 0) {
      setCreating(true)
      try {
        const presets = starterPresets(t).filter((p) =>
          selectedStarters.includes(p.id),
        )
        // One after the other, so the goals keep the order they were shown in.
        for (const preset of presets) {
          await api('/goals', { method: 'POST', body: preset.input })
        }
      } catch {
        // Proceed to close tour even if a preset fails
      } finally {
        // Also after a failure: the presets created before it must show up.
        // (The goals remote's refreshGoalData: the same two caches.)
        await Promise.all(
          [['goals'], ['profiles']].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
        )
        setCreating(false)
      }
    }
    setStep(0)
    setSelectedStarters([])
    close()
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setStep(0)
      close()
    }
  }

  return {
    firstName: user.name.split(' ')[0],
    isOpen,
    step,
    current: STEPS[step],
    isLastStep: step === STEPS.length - 1,
    goTo: setStep,
    goBack: () => setStep((s) => Math.max(0, s - 1)),
    goNext: () => setStep((s) => Math.min(STEPS.length - 1, s + 1)),
    selectedStarters,
    toggleStarter,
    creating,
    handleFinish,
    handleOpenChange,
  }
}
