import type { BadgeId } from '@mocha-demo/api-types'
import { useBadges, useSelectBadge } from '../../../../../service/api'
import { BADGE_CATEGORIES } from '../../../constants'

/** The badge catalog, grouped for the picker, and the choice being saved. */
export function useBadgePicker({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const badges = useBadges({ enabled: open })
  const select = useSelectBadge()

  const data = badges.data
  const selectedId = data?.selectedBadgeId ?? null
  const pendingId = select.isPending ? select.variables : undefined
  const unlockedCount = data?.badges.filter((badge) => badge.unlocked).length ?? 0

  /** Each category with its badges, weakest first; empty ones left out. */
  const categories = data
    ? BADGE_CATEGORIES.map((category) => ({
        category,
        items: data.badges
          .filter((badge) => badge.category === category)
          .sort((a, b) => a.tier - b.tier || a.threshold - b.threshold),
      })).filter(({ items }) => items.length > 0)
    : []

  const choose = (id: BadgeId | null) => {
    if (select.isPending || id === selectedId) return
    select.mutate(id, { onSuccess: () => onOpenChange(false) })
  }

  const handleOpenChange = (next: boolean) => {
    if (!next) select.reset()
    onOpenChange(next)
  }

  return {
    badges,
    data,
    categories,
    selectedId,
    pendingId,
    unlockedCount,
    selectError: select.error,
    choose,
    handleOpenChange,
  }
}
