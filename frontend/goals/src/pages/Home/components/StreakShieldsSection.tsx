import { Button, Chip, Typography } from '@mocha/design-system'
import { Shield, ShieldCheck } from 'lucide-react'
import {
  type ApiError,
  useBuyStreakShield,
  useUseStreakShield,
} from '@mocha-demo/api-client'
import { errorMessage, useT } from '@mocha-demo/messages'
import type { HomeProfile } from '@mocha-demo/api-types'
import { CopyId } from '@mocha-demo/ui'
import { isTodayFrozen } from '../utils/daySummary'
import { CollapsibleSection } from './CollapsibleSection'

interface StreakShieldsSectionProps {
  profile: HomeProfile
  shields: NonNullable<HomeProfile['streakShields']>
}

/** The streak shields: how many are left, buying one, resting today. */
export function StreakShieldsSection({ profile, shields }: StreakShieldsSectionProps) {
  const t = useT('home')
  const buyShield = useBuyStreakShield()
  const useShield = useUseStreakShield()
  const frozen = isTodayFrozen(profile)
  const canBuyShield =
    shields.available < shields.max && shields.availablePoints >= shields.cost

  return (
    <CollapsibleSection
      icon={Shield}
      tone="info"
      title={t('page.shieldsTitle')}
      subtitle={t('page.shieldsSubtitle', {
        available: shields.available,
        max: shields.max,
        points: shields.availablePoints,
      })}
      badge={
        frozen ? (
          <Chip
            size="sm"
            variant="subtle"
            color="info"
            label={t('page.protectedTodayChip')}
            icon={<ShieldCheck className="size-3" aria-hidden />}
          />
        ) : (
          <Chip
            size="sm"
            variant="subtle"
            color="default"
            label={t('page.shieldsCount', {
              available: shields.available,
              max: shields.max,
            })}
          />
        )
      }
      defaultOpen={false}
      headerLink={{ to: '/performance', label: t('page.performance') }}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <Typography as="span" variant="body-2" weight="medium">
              {t('page.autoProtection')}
            </Typography>
            <div
              className="flex items-center gap-1"
              aria-label={t('page.shieldsAria', {
                available: shields.available,
                max: shields.max,
              })}
            >
              {Array.from({ length: shields.max }).map((_, idx) => {
                const active = idx < shields.available
                return (
                  <span
                    key={idx}
                    className={`flex size-5 items-center justify-center rounded-md border ${
                      active
                        ? 'border-info-bold/40 bg-info-subtle text-info-bold'
                        : 'border-outline-1 bg-surface-2 text-content-secondary/50'
                    }`}
                  >
                    <Shield className="size-3" aria-hidden />
                  </span>
                )
              })}
            </div>
          </div>
          <Typography as="p" variant="caption" color="secondary">
            {t('page.shieldsHint')}{' '}
            <strong className="text-content-primary">
              {t('page.shieldsPoints', { count: shields.availablePoints })}
            </strong>{' '}
            {t('page.shieldsTotal', { count: profile.stats.points })}
          </Typography>
          <div className="mt-1 flex items-center gap-2">
            <CopyId value={profile.user.publicId} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {shields.available < shields.max && (
            <Button
              size="sm"
              variant="outlined-secondary"
              disabled={!canBuyShield}
              loading={buyShield.isPending}
              onClick={() => buyShield.mutate()}
            >
              {t('page.buyShield', { cost: shields.cost })}
            </Button>
          )}
          {shields.available > 0 &&
            profile.today.checkIns === 0 &&
            !frozen && (
              <Button
                size="sm"
                variant="text"
                loading={useShield.isPending}
                leftIcon={<ShieldCheck className="size-3.5" aria-hidden />}
                onClick={() => useShield.mutate(profile.today.date)}
              >
                {t('page.restToday')}
              </Button>
            )}
        </div>
      </div>

      {(buyShield.error || useShield.error) && (
        <Typography as="p" variant="caption" color="error" className="mt-2">
          {errorMessage(
            (buyShield.error || useShield.error) as ApiError | Error,
          )}
        </Typography>
      )}
    </CollapsibleSection>
  )
}
