import { Tooltip } from '@mocha/design-system'
import { useT } from '@mocha-demo/messages'
import type { ProfileBadge } from '@mocha-demo/api-types'
import { useBadgeText } from '../../../hooks/useBadgeText'
import { BadgeMedal } from '../../BadgeMedal'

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

interface AvatarBadgeProps {
  badge: ProfileBadge
  isOwner: boolean
  onEdit: () => void
}

/** The featured badge pinned to the avatar's top-right corner. */
export function AvatarBadge({ badge, isOwner, onEdit }: AvatarBadgeProps) {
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
