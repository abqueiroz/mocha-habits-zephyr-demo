// From Mocha Habits (frontend/src/features/profile/account-settings-page.tsx),
// with the profile card only (no password change or account deletion).
import { useState, type FormEvent, type ReactNode } from 'react'
import { Button, FormTextInput, Typography } from '@mocha/design-system'
import { useMutation } from '@tanstack/react-query'
import { UserRound } from 'lucide-react'
import { ApiError, updateName, useSessionUser } from '@mocha-demo/api-client'
import { useT } from '@mocha-demo/messages'
import { PageHeader } from '@mocha-demo/ui'

/** The field error a mutation reported for `field`, if any. */
const fieldError = (error: unknown, field: string) =>
  error instanceof ApiError ? error.fieldErrors[field]?.[0] : undefined

function SettingsCard({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: typeof UserRound
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-outline-1 bg-surface-1 p-5 shadow-xs sm:p-6">
      <div className="flex items-start gap-3">
        <span
          className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-subtle/30 text-primary-main ring-1 ring-primary-main/15"
          aria-hidden
        >
          <Icon className="size-4.5" />
        </span>
        <div className="min-w-0">
          <Typography as="h2" variant="h3">
            {title}
          </Typography>
          {description && (
            <Typography as="p" variant="body-2" color="secondary" className="mt-0.5">
              {description}
            </Typography>
          )}
        </div>
      </div>
      {children}
    </section>
  )
}

function ProfileCard() {
  const user = useSessionUser()
  const t = useT('profile')
  const [name, setName] = useState(user.name)

  const save = useMutation({
    mutationFn: () => updateName(name.trim()),
    meta: { inlineErrors: true },
  })

  const trimmed = name.trim()
  const unchanged = trimmed === user.name
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    save.mutate()
  }

  return (
    <SettingsCard icon={UserRound} title={t('settings.profile.title')}>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <FormTextInput
          size="full"
          label={t('settings.profile.name')}
          autoComplete="name"
          value={name}
          error={fieldError(save.error, 'name')}
          onChange={(event) => {
            setName(event.target.value)
            save.reset()
          }}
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
          <Button type="submit" loading={save.isPending} disabled={unchanged || trimmed.length === 0}>
            {t('settings.profile.save')}
          </Button>
          {save.isSuccess && !save.isPending && (
            <Typography as="p" variant="body-2" color="success" role="status">
              {t('settings.profile.saved')}
            </Typography>
          )}
        </div>
      </form>
    </SettingsCard>
  )
}

export function AccountSettingsPage() {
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
