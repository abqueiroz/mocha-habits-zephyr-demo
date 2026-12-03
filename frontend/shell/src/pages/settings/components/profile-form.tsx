import { Avatar, AvatarFallback, Button, FormTextInput, SelectField, showSnackbar } from '@mocha/design-system'
import { ApiError } from '@mocha-demo/api-client'
import { profileInputSchema, type Me, type ProfileInput } from '@mocha-demo/api-types'
import { common, errorMessage, translateMessage } from '@mocha-demo/i18n'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { shellText } from '../../../i18n'
import { useUpdateProfile } from '../hooks/use-update-profile'

const deviceTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

export function ProfileForm({ me }: { me: Me }) {
  const t = shellText.useT()
  const tc = common.useT()
  const update = useUpdateProfile()
  const [formError, setFormError] = useState<string | null>(null)

  // Same schema as the API's PATCH /me: one rule, one message key.
  const form = useForm<ProfileInput>({
    resolver: zodResolver(profileInputSchema),
    defaultValues: { name: me.name, timezone: me.timezone },
  })
  const { errors, isDirty } = form.formState
  const name = form.watch('name')
  const timezone = form.watch('timezone')

  const timezones = useMemo(() => {
    const all = Intl.supportedValuesOf('timeZone')
    return (all.includes(me.timezone) ? all : [me.timezone, ...all]).map((zone) => ({
      value: zone,
      label: zone.replaceAll('_', ' '),
    }))
  }, [me.timezone])

  const submit = form.handleSubmit((values) => {
    setFormError(null)
    update.mutate(values, {
      onSuccess: (saved) => {
        form.reset({ name: saved.name, timezone: saved.timezone })
        showSnackbar({ title: t('settings.profile.saved'), variant: 'success' })
      },
      onError: (error) => {
        // Field errors from the API land under their fields, like the form's own.
        if (error instanceof ApiError && Object.keys(error.fieldErrors).length) {
          for (const [field, messages] of Object.entries(error.fieldErrors)) {
            form.setError(field as keyof ProfileInput, { message: messages?.[0] })
          }
        } else {
          setFormError(errorMessage(error))
        }
      },
    })
  })

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className="flex items-end gap-3">
        <Avatar className="mb-0.5 size-11">
          <AvatarFallback>{initials(name)}</AvatarFallback>
        </Avatar>
        <FormTextInput
          label={t('settings.profile.name')}
          autoComplete="name"
          error={errors.name && translateMessage(errors.name.message)}
          containerClassName="flex-1"
          {...form.register('name')}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Controller
          control={form.control}
          name="timezone"
          render={({ field }) => (
            <SelectField
              label={t('settings.profile.timezone')}
              options={timezones}
              value={field.value}
              onValueChange={field.onChange}
              searchable
            />
          )}
        />
        {errors.timezone && (
          <p role="alert" className="text-sm text-error-main">
            {translateMessage(errors.timezone.message)}
          </p>
        )}
        {timezone !== deviceTimezone && (
          <Button
            variant="text"
            size="sm"
            className="self-start"
            onClick={() => form.setValue('timezone', deviceTimezone, { shouldDirty: true })}
          >
            {t('settings.profile.useDevice', { timezone: deviceTimezone })}
          </Button>
        )}
      </div>
      {formError && (
        <p role="alert" className="text-sm text-error-main">
          {formError}
        </p>
      )}
      <div className="flex justify-end">
        <Button type="submit" loading={update.isPending} disabled={!isDirty}>
          {tc('actions.save')}
        </Button>
      </div>
    </form>
  )
}
