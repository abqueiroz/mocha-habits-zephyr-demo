// From Mocha Habits (frontend/src/features/profile/profile-summary.tsx),
// without following people and "sign out of all devices" (no sign-in here).
import { useRef, useState } from 'react'
import { Typography } from '@mocha/design-system'
import { Coins, Flame, Sparkles, SquareCheckBig, Trophy } from 'lucide-react'
import type { Profile } from '@mocha-demo/api-types'
import { formatNumber, useT } from '@mocha-demo/messages'
import { CopyId } from '@mocha-demo/ui'
import { BadgePickerDialog } from '../BadgePickerDialog'
import { ProfileIdentity } from './components/ProfileIdentity'
import { Stat } from './components/Stat'
import { StreakShieldsCard } from './components/StreakShieldsCard'

/** The sidebar: who the person is, their numbers and (owner) the streak shields. */
export function ProfileSummary({ profile }: { profile: Profile }) {
  const { user, stats, isOwner, streakShields } = profile
  const t = useT('profile')
  const [pickingBadge, setPickingBadge] = useState(false)
  // The one badge control that never unmounts for the owner. Focus moves to it
  // before the picker opens, so the dialog hands focus back to it on close even
  // when the medal (or the old label) disappears after the choice.
  const badgeButtonRef = useRef<HTMLButtonElement>(null)
  const openBadgePicker = () => {
    badgeButtonRef.current?.focus()
    setPickingBadge(true)
  }

  return (
    <aside className="flex h-fit flex-col gap-4 rounded-2xl border border-outline-1 bg-surface-1 p-4 sm:p-5 shadow-xs">
      <ProfileIdentity
        profile={profile}
        badgeButtonRef={badgeButtonRef}
        onEditBadge={openBadgePicker}
      />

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
        <StreakShieldsCard profile={profile} shields={streakShields} />
      )}
      {isOwner && <BadgePickerDialog open={pickingBadge} onOpenChange={setPickingBadge} />}
    </aside>
  )
}
