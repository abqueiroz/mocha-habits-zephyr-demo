import { createElement, useId } from 'react'
import { Typography } from '@mocha/design-system'
import { useT } from '@mocha-demo/messages'
import type { BadgeCategory, BadgeId, BadgeItem } from '@mocha-demo/api-types'
import { useBadgeText } from '../../../hooks/useBadgeText'
import { badgeIcon } from '../../../utils/badges'
import { BadgeCard } from './BadgeCard'

interface CategorySectionProps {
  category: BadgeCategory
  badges: BadgeItem[]
  selectedId: BadgeId | null
  pendingId: BadgeId | null | undefined
  onSelect: (id: BadgeId) => void
}

export function CategorySection({
  category,
  badges,
  selectedId,
  pendingId,
  onSelect,
}: CategorySectionProps) {
  const t = useT('profile')
  const text = useBadgeText()
  const headingId = useId()
  const unlocked = badges.filter((badge) => badge.unlocked).length

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {createElement(badgeIcon('', category), {
            className: 'size-4 text-content-secondary',
            'aria-hidden': true,
          })}
          <Typography as="h3" id={headingId} variant="body-2" weight="semibold">
            {text.category(category)}
          </Typography>
        </div>
        <Typography as="span" variant="caption" color="secondary" className="tabular-nums">
          {t('badges.picker.categoryCount', { unlocked, total: badges.length })}
        </Typography>
      </div>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {badges.map((badge) => (
          <li key={badge.id} className="flex min-w-0">
            <BadgeCard
              badge={badge}
              selected={badge.id === selectedId}
              busy={pendingId === badge.id}
              onSelect={() => onSelect(badge.id)}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
