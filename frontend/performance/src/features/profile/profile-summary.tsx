// From Mocha Habits (frontend/src/features/profile/profile-summary.tsx),
// without following people and "sign out of all devices" (no sign-in here).
import {
  Button,
  Chip,
  Tooltip,
  Typography,
} from '@mocha/design-system'
import {
  Award,
  Coins,
  Flame,
  Shield,
  ShieldCheck,
  Sparkles,
  SquareCheckBig,
  Trophy,
} from 'lucide-react'
import { useRef, useState, type ComponentType } from 'react'
import { type ApiError, useBuyStreakShield, useUseStreakShield } from '@mocha-demo/api-client'
import type { Profile, ProfileBadge } from '@mocha-demo/api-types'
import { errorMessage, formatDay, formatNumber, toIsoDate, useT } from '@mocha-demo/messages'
import { CopyId, UserAvatar } from '@mocha-demo/ui'
import { BadgeMedal } from './badge-icon'
import { TIER_TEXT, toTier, useBadgeText } from './badge-meta'
import { BadgePickerDialog } from './badge-picker'

/** What a badge is, shown when hovering or focusing the medal on the avatar. */
function BadgeTooltipContent({
  badge,
  isOwner,
}: {
  badge: ProfileBadge
  isOwner: boolean
}) {
  const t = useT('profile')
  const text = useBadgeText()
  return (
    <span className="flex max-w-56 flex-col gap-0.5 text-left">
      <span className="font-semibold">
        {text.title(badge.id)} · {text.tier(badge.tier)}
      </span>
      <span className="opacity-80">{text.description(badge.id)}</span>
      {isOwner && <span className="opacity-60">{t('badges.change')}</span>}
    </span>
  )
}

/** The featured badge pinned to the avatar's top-right corner. */
function AvatarBadge({
  badge,
  isOwner,
  onEdit,
}: {
  badge: ProfileBadge
  isOwner: boolean
  onEdit: () => void
}) {
  const t = useT('profile')
  const text = useBadgeText()
  const label: string = t('badges.medalAria', { title: text.title(badge.id) })
  const medal = (
    <BadgeMedal id={badge.id} category={badge.category} tier={badge.tier} size="sm" />
  )
  const frame =
    'absolute -top-1.5 -right-1.5 inline-flex rounded-full border-2 border-surface-1 bg-surface-1 shadow-xs'

  return (
    <Tooltip content={<BadgeTooltipContent badge={badge} isOwner={isOwner} />}>
      {isOwner ? (
        <button
          type="button"
          aria-label={`${label}. ${t('badges.change')}`}
          onClick={onEdit}
          className={`${frame} cursor-pointer transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-main`}
        >
          {medal}
        </button>
      ) : (
        <span
          role="img"
          tabIndex={0}
          aria-label={label}
          className={`${frame} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-main`}
        >
          {medal}
        </span>
      )}
    </Tooltip>
  )
}

function Stat({
  icon: Icon,
  tone = 'neutral',
  label,
  value,
}: {
  icon: ComponentType<{ className?: string }>
  tone?: 'primary' | 'warning' | 'success' | 'info' | 'neutral'
  label: string
  value: string
}) {
  const toneClass =
    tone === 'primary'
      ? 'bg-primary-subtle/25 text-primary-main'
      : tone === 'warning'
        ? 'bg-warning-subtle/60 text-warning-bold'
        : tone === 'success'
          ? 'bg-success-subtle/60 text-success-bold'
          : tone === 'info'
            ? 'bg-info-subtle/60 text-info-bold'
            : 'bg-surface-3 text-content-secondary'

  return (
    <div className="flex items-center justify-between gap-2.5 rounded-xl bg-surface-2/40 px-2.5 py-2 transition-colors hover:bg-surface-2/80">
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className={`flex size-7 shrink-0 items-center justify-center rounded-lg ${toneClass}`}
          aria-hidden
        >
          <Icon className="size-3.5" />
        </span>
        <Typography as="dt" variant="caption" color="secondary" className="truncate">
          {label}
        </Typography>
      </div>
      <Typography as="dd" variant="body-2" weight="semibold" className="shrink-0 tabular-nums">
        {value}
      </Typography>
    </div>
  )
}

export function ProfileSummary({ profile }: { profile: Profile }) {
  const { user, stats, isOwner, streakShields } = profile
  const badge = profile.badge ?? null
  const t = useT('profile')
  const badgeText = useBadgeText()
  const [pickingBadge, setPickingBadge] = useState(false)
  // The one badge control that never unmounts for the owner. Focus moves to it
  // before the picker opens, so the dialog hands focus back to it on close even
  // when the medal (or the old label) disappears after the choice.
  const badgeButtonRef = useRef<HTMLButtonElement>(null)
  const openBadgePicker = () => {
    badgeButtonRef.current?.focus()
    setPickingBadge(true)
  }
  const buyShield = useBuyStreakShield()
  const useShield = useUseStreakShield()

  const isTodayFrozen = Boolean(
    streakShields?.frozenDates.includes(profile.today.date),
  )
  const canBuyShield = Boolean(
    streakShields &&
      streakShields.available < streakShields.max &&
      streakShields.availablePoints >= streakShields.cost,
  )

  return (
    <aside className="flex h-fit flex-col gap-4 rounded-2xl border border-outline-1 bg-surface-1 p-4 sm:p-5 shadow-xs">
      <div className="flex items-center gap-3.5 lg:flex-col lg:items-start">
        <div className="relative">
          <UserAvatar
            name={user.name}
            avatarUrl={user.avatarUrl}
            className="size-12 sm:size-16 ring-2 ring-outline-1 ring-offset-2 ring-offset-surface-1 lg:size-20"
            fallbackClassName="text-lg sm:text-2xl lg:text-3xl"
          />
          <span
            title={t('summary.totalPointsTitle', { count: stats.points })}
            className="absolute -right-1 -bottom-1 inline-flex items-center gap-0.5 rounded-full border border-surface-1 bg-primary-subtle px-1.5 py-0.5 text-[10px] font-bold text-primary-main shadow-xs"
          >
            <Sparkles className="size-2.5" aria-hidden />
            {formatNumber(stats.points)}
          </span>
          {badge && (
            <AvatarBadge
              badge={badge}
              isOwner={isOwner}
              onEdit={openBadgePicker}
            />
          )}
        </div>
        <div className="min-w-0">
          <Typography as="h2" variant="h3" className="truncate">
            {user.name}
          </Typography>
          {isOwner ? (
            <button
              ref={badgeButtonRef}
              type="button"
              onClick={openBadgePicker}
              aria-label={
                badge
                  ? `${t('badges.medalAria', { title: badgeText.title(badge.id) })}. ${t('badges.change')}`
                  : undefined
              }
              title={badge ? undefined : t('badges.chooseHint')}
              className={
                badge
                  ? `typo-caption block max-w-full cursor-pointer truncate rounded font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-main ${TIER_TEXT[toTier(badge.tier)]}`
                  : 'typo-caption inline-flex cursor-pointer items-center gap-1 rounded font-medium text-content-secondary transition-colors hover:text-primary-main focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-main'
              }
            >
              {badge ? (
                badgeText.title(badge.id)
              ) : (
                <>
                  <Award className="size-3.5" aria-hidden />
                  {t('badges.choose')}
                </>
              )}
            </button>
          ) : (
            badge && (
              <Typography
                as="p"
                variant="caption"
                weight="semibold"
                className={`truncate ${TIER_TEXT[toTier(badge.tier)]}`}
              >
                {badgeText.title(badge.id)}
              </Typography>
            )
          )}
          <Typography as="p" variant="caption" color="secondary">
            {t('summary.since', { date: formatDay(toIsoDate(new Date(user.joinedAt))) })}
          </Typography>
        </div>
      </div>

      <div className="flex flex-col items-start gap-1 border-b border-outline-1 pb-3.5">
        <CopyId value={user.publicId} />
        {isOwner && (
          <Typography as="p" variant="caption" color="secondary">
            {t('summary.shareId')}
          </Typography>
        )}
      </div>

      <dl className="flex flex-col gap-1.5">
        <Stat
          icon={Sparkles}
          tone="primary"
          label={t('summary.totalPoints')}
          value={formatNumber(stats.points)}
        />
        {isOwner && streakShields && (
          <Stat
            icon={Coins}
            tone="success"
            label={t('summary.availablePoints')}
            value={formatNumber(streakShields.availablePoints)}
          />
        )}
        <Stat
          icon={Trophy}
          tone="warning"
          label={t('summary.bonusPoints')}
          value={formatNumber(stats.bonusPoints)}
        />
        <Stat
          icon={Flame}
          tone="warning"
          label={t('summary.currentStreak')}
          value={t('summary.days', { count: stats.currentStreak })}
        />
        <Stat
          icon={Flame}
          tone="neutral"
          label={t('summary.longestStreak')}
          value={t('summary.days', { count: stats.longestStreak })}
        />
        <Stat
          icon={SquareCheckBig}
          tone="success"
          label={t('summary.checkIns')}
          value={formatNumber(stats.checkIns)}
        />
      </dl>

      {isOwner && streakShields && (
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
                available: streakShields.available,
                max: streakShields.max,
              })}
            >
              {Array.from({ length: streakShields.max }).map((_, idx) => {
                const active = idx < streakShields.available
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
              {t('summary.points', { count: streakShields.availablePoints })}
            </span>
            .
          </Typography>

          <div className="flex flex-col gap-1.5">
            {streakShields.available < streakShields.max && (
              <Button
                size="sm"
                variant="outlined-secondary"
                disabled={!canBuyShield}
                loading={buyShield.isPending}
                onClick={() => buyShield.mutate()}
              >
                {t('summary.buyShield', { cost: streakShields.cost })}
              </Button>
            )}
            {streakShields.available > 0 &&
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
      )}
      {isOwner && <BadgePickerDialog open={pickingBadge} onOpenChange={setPickingBadge} />}
    </aside>
  )
}
