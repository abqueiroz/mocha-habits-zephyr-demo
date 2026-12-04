import type { Ref } from 'react'
import { Typography } from '@mocha/design-system'
import { Award, Sparkles } from 'lucide-react'
import type { Profile } from '@mocha-demo/api-types'
import { formatDay, formatNumber, toIsoDate, useT } from '@mocha-demo/messages'
import { UserAvatar } from '@mocha-demo/ui'
import { TIER_TEXT } from '../../../constants'
import { useBadgeText } from '../../../hooks/useBadgeText'
import { toTier } from '../../../utils/badges'
import { AvatarBadge } from './AvatarBadge'

interface ProfileIdentityProps {
  profile: Profile
  /** The owner's badge button, kept focusable for the picker to return to. */
  badgeButtonRef: Ref<HTMLButtonElement>
  onEditBadge: () => void
}

/** Avatar with points and badge, the name, the featured badge and the join date. */
export function ProfileIdentity({ profile, badgeButtonRef, onEditBadge }: ProfileIdentityProps) {
  const { user, stats, isOwner } = profile
  const badge = profile.badge ?? null
  const t = useT('profile')
  const badgeText = useBadgeText()

  return (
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
            onEdit={onEditBadge}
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
            onClick={onEditBadge}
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
  )
}
