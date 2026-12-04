import { useState } from 'react'
import { Typography } from '@mocha/design-system'
import { ChevronDown, Sparkles } from 'lucide-react'
import { useT } from '@mocha-demo/messages'
import type { HomeProfile } from '@mocha-demo/api-types'

/** The daily bonus combo: how many check-ins to the next tier, and the tiers. */
export function BonusMeter({ profile }: { profile: HomeProfile }) {
  const [expanded, setExpanded] = useState(false)
  const { today, bonusTiers } = profile
  const { nextTier } = today
  const missing = nextTier ? nextTier.checkIns - today.checkIns : 0
  const t = useT('home')

  return (
    <div className="rounded-xl border border-outline-1/80 bg-surface-2/45">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-surface-2/80"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 shrink-0 text-warning-bold" aria-hidden />
          <Typography as="span" variant="body-2" weight="medium">
            {today.bonus > 0
              ? t('today.bonusToday', { count: today.bonus })
              : t('today.bonusCombo')}
          </Typography>
          <div className="hidden items-center gap-1 sm:flex" aria-hidden>
            {bonusTiers.map((tier) => {
              const reached = today.checkIns >= tier.checkIns
              return (
                <span
                  key={tier.checkIns}
                  className={`h-1.5 w-5 rounded-full ${
                    reached ? 'bg-heat-4' : 'bg-surface-3'
                  }`}
                />
              )
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Typography as="span" variant="caption" color="secondary">
            {nextTier
              ? t('today.missing', { count: missing, bonus: nextTier.bonus })
              : t('today.maxBonus')}
          </Typography>
          <ChevronDown
            className={`size-4 text-content-secondary transition-transform duration-200 ${
              expanded ? 'rotate-180' : ''
            }`}
            aria-hidden
          />
        </div>
      </button>

      {expanded && (
        <ol
          className="grid grid-cols-3 gap-2 border-t border-outline-1/70 px-3.5 py-3"
          aria-label={t('today.tiers')}
        >
          {bonusTiers.map((tier) => {
            const reached = today.checkIns >= tier.checkIns
            return (
              <li key={tier.checkIns} className="flex flex-col gap-1">
                <span
                  className={`block h-2 rounded-full ${
                    reached ? 'bg-heat-4' : 'bg-heat-0'
                  }`}
                />
                <Typography
                  as="span"
                  variant="caption"
                  color={reached ? 'primary' : 'secondary'}
                >
                  {t('today.tier', { count: tier.checkIns, bonus: tier.bonus })}
                </Typography>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
