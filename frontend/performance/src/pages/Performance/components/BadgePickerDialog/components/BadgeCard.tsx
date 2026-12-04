import { ProgressBar, Typography } from '@mocha/design-system'
import { useT } from '@mocha-demo/messages'
import type { BadgeItem } from '@mocha-demo/api-types'
import { TIER_TEXT } from '../../../constants'
import { useBadgeText } from '../../../hooks/useBadgeText'
import { toTier } from '../../../utils/badges'
import { BadgeMedal } from '../../BadgeMedal'
import { CARD_BASE, CARD_IDLE, CARD_LOCKED, CARD_SELECTED } from '../constants'
import { SelectedMark } from './SelectedMark'

interface BadgeCardProps {
  badge: BadgeItem
  selected: boolean
  busy: boolean
  onSelect: () => void
}

/** An earned badge to feature, or a locked one with how far it is. */
export function BadgeCard({ badge, selected, busy, onSelect }: BadgeCardProps) {
  const t = useT('profile')
  const text = useBadgeText()
  const title = text.title(badge.id)
  const howTo = text.howTo(badge.category, badge.threshold)
  const tier = toTier(badge.tier)

  if (!badge.unlocked) {
    return (
      <button
        type="button"
        disabled
        aria-disabled="true"
        aria-label={t('badges.picker.lockedAria', {
          title,
          howTo,
          progress: badge.progress,
          threshold: badge.threshold,
        })}
        className={`${CARD_BASE} ${CARD_LOCKED}`}
      >
        <BadgeMedal
          id={badge.id}
          category={badge.category}
          tier={tier}
          size="lg"
          locked
        />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex items-start justify-between gap-2">
            <Typography as="span" variant="body-2" weight="semibold" className="min-w-0 break-words">
              {title}
            </Typography>
            <Typography as="span" variant="caption" color="secondary" className="shrink-0">
              {t('badges.picker.locked')}
            </Typography>
          </span>
          <Typography as="span" variant="caption" color="secondary">
            {howTo}
          </Typography>
          <span className="mt-1 flex items-center gap-2">
            <ProgressBar
              size="sm"
              className="flex-1"
              value={Math.min(badge.progress, badge.threshold)}
              max={badge.threshold}
              aria-label={t('badges.picker.progressAria', { title })}
            />
            <Typography
              as="span"
              variant="caption"
              weight="medium"
              color="secondary"
              className="shrink-0 tabular-nums"
            >
              {t('badges.picker.progress', {
                progress: Math.min(badge.progress, badge.threshold),
                threshold: badge.threshold,
              })}
            </Typography>
          </span>
        </span>
      </button>
    )
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={t('badges.picker.selectAria', { title })}
      aria-busy={busy || undefined}
      onClick={onSelect}
      className={`${CARD_BASE} ${selected ? CARD_SELECTED : CARD_IDLE} ${busy ? 'opacity-70' : ''}`}
    >
      <BadgeMedal id={badge.id} category={badge.category} tier={tier} size="lg" />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-start justify-between gap-2">
          <Typography as="span" variant="body-2" weight="semibold" className="min-w-0 break-words">
            {title}
          </Typography>
          {selected && <SelectedMark label={t('badges.picker.selected')} />}
        </span>
        <Typography as="span" variant="caption" color="secondary">
          {text.description(badge.id)}
        </Typography>
        <Typography
          as="span"
          variant="caption"
          weight="semibold"
          className={TIER_TEXT[tier]}
        >
          {text.tier(tier)} · {t('badges.picker.unlocked')}
        </Typography>
      </span>
    </button>
  )
}
