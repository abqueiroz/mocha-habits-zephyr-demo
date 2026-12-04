import { Button, Chip, Typography } from '@mocha/design-system'
import { Shield, ShieldCheck } from 'lucide-react'
import { type ApiError, useBuyStreakShield, useUseStreakShield } from '@mocha-demo/api-client'
import type { Profile } from '@mocha-demo/api-types'
import { errorMessage, useT } from '@mocha-demo/messages'

interface StreakShieldsCardProps {
  profile: Profile
  shields: NonNullable<Profile['streakShields']>
}

/** Owner only: the streak shields left, buying one and resting today. */
export function StreakShieldsCard({ profile, shields }: StreakShieldsCardProps) {
  const t = useT('profile')
  const buyShield = useBuyStreakShield()
  const useShield = useUseStreakShield()

  const isTodayFrozen = shields.frozenDates.includes(profile.today.date)
  const canBuyShield =
    shields.available < shields.max && shields.availablePoints >= shields.cost

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-outline-1 bg-surface-2/40 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Shield className="size-4 text-info-bold" aria-hidden />
          <Typography as="span" variant="caption" weight="semibold">
            {t('summary.shields')}
          </Typography>
        </div>
        <div
          className="flex items-center gap-1"
          aria-label={t('summary.shieldsAria', {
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
                    : 'border-outline-1 bg-surface-1 text-content-secondary/40'
                }`}
              >
                <Shield className="size-3" aria-hidden />
              </span>
            )
          })}
        </div>
      </div>

      <Typography as="p" variant="caption" color="secondary">
        {t('summary.shieldsHint')}{' '}
        <span className="font-semibold text-content-primary">
          {t('summary.points', { count: shields.availablePoints })}
        </span>
        .
      </Typography>

      <div className="flex flex-col gap-1.5">
        {shields.available < shields.max && (
          <Button
            size="sm"
            variant="outlined-secondary"
            disabled={!canBuyShield}
            loading={buyShield.isPending}
            onClick={() => buyShield.mutate()}
          >
            {t('summary.buyShield', { cost: shields.cost })}
          </Button>
        )}
        {shields.available > 0 &&
          profile.today.checkIns === 0 &&
          !isTodayFrozen && (
            <Button
              size="sm"
              variant="text"
              loading={useShield.isPending}
              leftIcon={<ShieldCheck className="size-3.5" aria-hidden />}
              onClick={() => useShield.mutate(profile.today.date)}
            >
              {t('summary.restToday')}
            </Button>
          )}
        {isTodayFrozen && (
          <Chip
            size="sm"
            variant="subtle"
            color="info"
            label={t('summary.protectedToday')}
            icon={<ShieldCheck className="size-3" aria-hidden />}
          />
        )}
      </div>

      {(buyShield.error || useShield.error) && (
        <Typography as="p" variant="caption" color="error">
          {errorMessage(
            (buyShield.error || useShield.error) as ApiError | Error,
          )}
        </Typography>
      )}
    </div>
  )
}
