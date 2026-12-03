import { SegmentButton, Skeleton } from '@mocha/design-system'
import { useMe } from '@mocha-demo/api-client'
import { common, errorMessage } from '@mocha-demo/i18n'
import { languageAtom, themePreferenceAtom, type Language, type ThemePreference } from '@mocha-demo/state'
import { ErrorState, PageHeader, SectionCard } from '@mocha-demo/ui'
import { useAtom } from 'jotai'
import { shellText } from '../../i18n'
import { ProfileForm } from './components/profile-form'

/** Lives in the shell, not in a remote: theme and language change the whole app. */
export function SettingsPage() {
  const t = shellText.useT()
  const tc = common.useT()
  const me = useMe()
  const [theme, setTheme] = useAtom(themePreferenceAtom)
  const [language, setLanguage] = useAtom(languageAtom)

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t('settings.title')} description={t('settings.description')} />
      <SectionCard title={t('settings.profile.title')} description={t('settings.profile.description')}>
        {me.data ? (
          // Keyed by the saved values, so a save elsewhere resets the form.
          <ProfileForm key={`${me.data.name}|${me.data.timezone}`} me={me.data} />
        ) : me.isError ? (
          <ErrorState title={errorMessage(me.error)} onRetry={() => me.refetch()} retrying={me.isFetching} />
        ) : (
          <Skeleton variant="list" lines={2} />
        )}
      </SectionCard>

      <div className="grid gap-5 md:grid-cols-2">
        <SectionCard title={t('settings.appearance.title')} description={t('settings.appearance.description')}>
          <SegmentButton
            fullWidth
            value={theme}
            onChange={(value) => setTheme(value as ThemePreference)}
            options={[
              { value: 'light', label: tc('theme.light') },
              { value: 'dark', label: tc('theme.dark') },
              { value: 'system', label: tc('theme.system') },
            ]}
          />
        </SectionCard>
        <SectionCard title={t('settings.language.title')} description={t('settings.language.description')}>
          <SegmentButton
            fullWidth
            value={language}
            onChange={(value) => setLanguage(value as Language)}
            options={[
              { value: 'pt-BR', label: tc('language.pt-BR') },
              { value: 'en-US', label: tc('language.en-US') },
            ]}
          />
        </SectionCard>
      </div>

      <SectionCard title={t('settings.demo.title')} description={t('settings.demo.description')} className="bg-surface-2" />
    </div>
  )
}
