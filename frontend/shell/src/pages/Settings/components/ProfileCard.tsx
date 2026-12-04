import { Button, FormTextInput, Typography } from '@mocha/design-system'
import { UserRound } from 'lucide-react'
import { useT } from '@mocha-demo/messages'
import { useProfileForm } from '../hooks/useProfileForm'
import { SettingsCard } from './SettingsCard'

/** The name to edit and the e-mail, which can't change. */
export function ProfileCard() {
  const t = useT('profile')
  const { user, name, changeName, nameError, canSave, saving, saved, handleSubmit } =
    useProfileForm()

  return (
    <SettingsCard icon={UserRound} title={t('settings.profile.title')}>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <FormTextInput
          size="full"
          label={t('settings.profile.name')}
          autoComplete="name"
          value={name}
          error={nameError}
          onChange={(event) => changeName(event.target.value)}
        />
        <div className="flex flex-col gap-1">
          <FormTextInput
            size="full"
            label={t('settings.profile.email')}
            value={user.email}
            disabled
            readOnly
            // The DS paints disabled text with `text-action-disabled`, a 10%
            // background tint: the address would be barely visible. The class
            // lands on the wrapper, so it targets the input inside.
            className="[&_input:disabled]:text-text-secondary"
          />
          <Typography as="p" variant="caption" color="secondary">
            {t('settings.profile.emailLocked')}
          </Typography>
        </div>
        <div className="flex items-center gap-3">
          <Button type="submit" loading={saving} disabled={!canSave}>
            {t('settings.profile.save')}
          </Button>
          {saved && (
            <Typography as="p" variant="body-2" color="success" role="status">
              {t('settings.profile.saved')}
            </Typography>
          )}
        </div>
      </form>
    </SettingsCard>
  )
}
