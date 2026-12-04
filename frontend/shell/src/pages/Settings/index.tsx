// From Mocha Habits (frontend/src/features/profile/account-settings-page.tsx),
// with the profile card only (no password change or account deletion).
import { useT } from '@mocha-demo/messages'
import { PageHeader } from '@mocha-demo/ui'
import { ProfileCard } from './components/ProfileCard'

export default function SettingsPage() {
  const t = useT('profile')
  return (
    <div className="flex flex-col gap-5 pb-10">
      <PageHeader title={t('settings.title')} description={t('settings.subtitle')} />
      <div className="mx-auto flex w-full max-w-xl flex-col gap-5">
        <ProfileCard />
      </div>
    </div>
  )
}
