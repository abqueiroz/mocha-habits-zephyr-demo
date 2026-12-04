import { Typography } from '@mocha/design-system'
import { Check } from 'lucide-react'
import { useT } from '@mocha-demo/messages'
import { starterPresets } from '../constants'

interface StartStepProps {
  selected: string[]
  onToggle: (id: string) => void
}

/** Step 4: starter goals to create on the way out. */
export function StartStep({ selected: selectedStarters, onToggle }: StartStepProps) {
  const t = useT('onboarding')

  return (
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
              onClick={() => onToggle(preset.id)}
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
  )
}
