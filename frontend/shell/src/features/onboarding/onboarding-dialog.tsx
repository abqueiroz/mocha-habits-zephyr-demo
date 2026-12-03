// From Mocha Habits (frontend/src/features/onboarding/onboarding-dialog.tsx),
// without the "social" step: reminders, challenges and Explore are not part
// of this demo.
import { useState } from 'react'
import {
  Button,
  Chip,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Typography,
} from '@mocha/design-system'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Droplets,
  Dumbbell,
  Flame,
  History,
  Shield,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react'
import { api, queryClient } from '@mocha-demo/api-client'
import type { GoalInput } from '@mocha-demo/api-types'
import { useSessionUser } from '@mocha-demo/api-client'
import { useOnboardingState } from '@mocha-demo/state'
import { useT, type T } from '@mocha-demo/messages'

interface StarterPreset {
  id: string
  icon: typeof BookOpen
  badge: string
  input: GoalInput
}

/** Built when the tour opens, so the goals come in the app's language. */
const starterPresets = (t: T<'onboarding'>): StarterPreset[] => [
  {
    id: 'starter-reading',
    icon: BookOpen,
    badge: t('presets.reading.badge'),
    input: {
      title: t('presets.reading.title'),
      description: t('presets.reading.description'),
      period: 'daily',
      target: 1,
      visibility: 'public',
      endDate: null,
      objective: { total: 200, pace: 10, unit: t('presets.reading.unit') },
    },
  },
  {
    id: 'starter-water',
    icon: Droplets,
    badge: t('presets.water.badge'),
    input: {
      title: t('presets.water.title'),
      description: t('presets.water.description'),
      period: 'daily',
      target: 1,
      visibility: 'private',
      endDate: null,
      objective: null,
    },
  },
  {
    id: 'starter-workout',
    icon: Dumbbell,
    badge: t('presets.workout.badge'),
    input: {
      title: t('presets.workout.title'),
      description: t('presets.workout.description'),
      period: 'weekly',
      target: 4,
      visibility: 'public',
      endDate: null,
      objective: null,
    },
  },
  {
    id: 'starter-focus',
    icon: Zap,
    badge: t('presets.focus.badge'),
    input: {
      title: t('presets.focus.title'),
      description: t('presets.focus.description'),
      period: 'daily',
      target: 1,
      visibility: 'private',
      endDate: null,
      objective: { total: 600, pace: 30, unit: 'min' },
    },
  },
]

const STEPS = [
  { id: 'welcome', icon: Sparkles },
  { id: 'goals', icon: Target },
  { id: 'streaks', icon: Flame },
  { id: 'start', icon: CheckCircle2 },
] as const

export function OnboardingDialog() {
  const user = useSessionUser()
  const { isOpen, close } = useOnboardingState(user.publicId)
  const t = useT('onboarding')

  const [step, setStep] = useState(0)
  const [selectedStarters, setSelectedStarters] = useState<string[]>([])
  const [creating, setCreating] = useState(false)

  const current = STEPS[step]
  const StepIcon = current.icon
  const isLastStep = step === STEPS.length - 1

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

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          setStep(0)
          close()
        }
      }}
      size="lg"
    >
      <DialogContent
        size="lg"
        className="max-h-[min(90vh,760px)] gap-0 overflow-hidden rounded-2xl border border-outline-1 p-0 shadow-level-3"
      >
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
                  {t('hello', { name: user.name.split(' ')[0] })}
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
                onClick={() => setStep(idx)}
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

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-5 sm:px-7">
          {step === 0 && (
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
          )}

          {step === 1 && (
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
          )}

          {step === 2 && (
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
          )}

          {step === 3 && (
            <div className="flex flex-col gap-3">
              <Typography as="p" variant="caption" color="secondary">
                {t('start.hint')}
              </Typography>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {starterPresets(t).map((preset) => {
                  const Icon = preset.icon
                  const selected = selectedStarters.includes(preset.id)
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleStarter(preset.id)}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                        selected
                          ? 'border-primary-main bg-primary-subtle/25 ring-1 ring-primary-main/30'
                          : 'border-outline-1 bg-surface-2/30 hover:border-outline-2 hover:bg-surface-2/60'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${
                          selected
                            ? 'bg-primary-main text-surface-1'
                            : 'bg-surface-3 text-content-secondary'
                        }`}
                      >
                        {selected ? (
                          <Check className="size-4" />
                        ) : (
                          <Icon className="size-4" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <Typography
                          as="p"
                          variant="body-2"
                          weight="semibold"
                          className="truncate"
                        >
                          {preset.input.title}
                        </Typography>
                        <Typography as="p" variant="caption" color="secondary">
                          {preset.badge}
                        </Typography>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>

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
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                {t('previous')}
              </Button>
            ) : (
              <Button
                type="button"
                variant="text"
                size="sm"
                onClick={handleFinish}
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
                onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              >
                {t('next')}
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                loading={creating}
                leftIcon={<Check className="size-4" aria-hidden />}
                onClick={handleFinish}
              >
                {selectedStarters.length > 0
                  ? t('createAndStart', { count: selectedStarters.length })
                  : t('start_action')}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

