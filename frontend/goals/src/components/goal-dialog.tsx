import { Button, FormDatePicker, FormTextarea, FormTextInput, SegmentButton, Typography } from '@mocha/design-system'
import { ApiError } from '@mocha-demo/api-client'
import {
  goalInputSchema,
  MAX_TARGET,
  type GoalFormValues,
  type GoalInput,
  type GoalView,
  type Period,
  type Visibility,
} from '@mocha-demo/api-types'
import { common, errorMessage, translateMessage } from '@mocha-demo/i18n'
import { FormDialog, FormDialogBody, FormDialogFooter } from '@mocha-demo/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { ListChecks, Pencil } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useCreateGoal, useUpdateGoal } from '../hooks/use-goal-mutations'
import { goalsText } from '../i18n'

const PERIODS: Period[] = ['daily', 'weekly', 'monthly']

/** A label above a control that brings none of its own (SegmentButton). */
function Labeled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="gl:flex gl:flex-col gl:gap-1.5">
      <Typography as="span" variant="body-2" weight="medium">
        {label}
      </Typography>
      {children}
    </div>
  )
}

/**
 * Create or edit a goal. Validated by `goalInputSchema` from
 * @mocha-demo/api-types, the same schema the API's ZodValidationPipe runs: a
 * rule changes in one place, and an error the API returns lands under the
 * same field with the same message.
 *
 * Mount it only while open: the form starts fresh every time.
 */
export function GoalDialog({ goal, onClose }: { goal?: GoalView; onClose: () => void }) {
  const t = goalsText.useT()
  const tc = common.useT()
  const create = useCreateGoal()
  const update = useUpdateGoal()
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<GoalFormValues, unknown, GoalInput>({
    resolver: zodResolver(goalInputSchema),
    defaultValues: goal
      ? {
          title: goal.title,
          description: goal.description,
          period: goal.period,
          target: goal.target,
          visibility: goal.visibility,
          startDate: goal.startDate,
          endDate: goal.endDate,
        }
      : { title: '', description: '', period: 'daily', target: 1, visibility: 'private', startDate: null, endDate: null },
  })
  const { errors } = form.formState
  const period = form.watch('period')
  const fieldError = (message?: string) => (message ? translateMessage(message) : undefined)

  const submit = form.handleSubmit(async (input) => {
    setFormError(null)
    try {
      if (goal) await update.mutateAsync({ id: goal.id, input })
      else await create.mutateAsync(input)
      onClose()
    } catch (error) {
      if (error instanceof ApiError && Object.keys(error.fieldErrors).length) {
        for (const [field, messages] of Object.entries(error.fieldErrors)) {
          form.setError(field as keyof GoalFormValues, { message: messages?.[0] })
        }
      } else {
        setFormError(errorMessage(error))
      }
    }
  })

  return (
    <FormDialog
      open
      onOpenChange={(open) => !open && onClose()}
      icon={goal ? Pencil : ListChecks}
      title={goal ? t('form.editTitle') : t('form.createTitle')}
      description={t('form.description')}
    >
      <form id="goal-form" onSubmit={submit} noValidate className="gl:flex gl:min-h-0 gl:flex-1 gl:flex-col">
        <FormDialogBody>
          <FormTextInput
            label={t('form.title')}
            placeholder={t('form.titlePlaceholder')}
            autoFocus
            error={fieldError(errors.title?.message)}
            {...form.register('title')}
          />
          <FormTextarea
            label={t('form.notes')}
            placeholder={t('form.notesPlaceholder')}
            size="full"
            rows={2}
            maxLength={500}
            error={fieldError(errors.description?.message)}
            {...form.register('description')}
          />
          <Labeled label={t('form.period')}>
            <SegmentButton
              fullWidth
              value={period}
              options={PERIODS.map((value) => ({ value, label: tc(`periods.${value}`) }))}
              onChange={(value) => {
                const next = value as Period
                form.setValue('period', next, { shouldDirty: true })
                // A daily goal is due once a day; others keep a valid target.
                const target = Number(form.getValues('target'))
                form.setValue('target', next === 'daily' ? 1 : Math.min(Math.max(target, 1), MAX_TARGET[next]))
              }}
            />
          </Labeled>
          {period !== 'daily' && (
            <FormTextInput
              label={t('form.target')}
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_TARGET[period]}
              error={fieldError(errors.target?.message) ?? undefined}
              {...form.register('target')}
            />
          )}
          <Controller
            control={form.control}
            name="visibility"
            render={({ field }) => (
              <Labeled label={t('form.visibility')}>
                <SegmentButton
                  fullWidth
                  value={field.value ?? 'private'}
                  onChange={(value) => field.onChange(value as Visibility)}
                  options={[
                    { value: 'private', label: t('goals.visibility.private') },
                    { value: 'public', label: t('goals.visibility.public') },
                  ]}
                />
              </Labeled>
            )}
          />
          <div className="gl:grid gl:gap-4 gl:sm:grid-cols-2">
            <Controller
              control={form.control}
              name="startDate"
              render={({ field }) => (
                <FormDatePicker
                  label={t('form.startDate')}
                  placeholder={t('form.startHint')}
                  value={field.value || null}
                  onValueChange={field.onChange}
                  error={fieldError(errors.startDate?.message)}
                />
              )}
            />
            <Controller
              control={form.control}
              name="endDate"
              render={({ field }) => (
                <FormDatePicker
                  label={t('form.endDate')}
                  placeholder={t('form.endHint')}
                  value={field.value || null}
                  onValueChange={field.onChange}
                  error={fieldError(errors.endDate?.message)}
                />
              )}
            />
          </div>
          {formError && (
            <Typography as="p" variant="body-2" role="alert" className="gl:text-error-main">
              {formError}
            </Typography>
          )}
        </FormDialogBody>
        <FormDialogFooter>
          <Button variant="outlined-secondary" onClick={onClose}>
            {tc('actions.cancel')}
          </Button>
          <Button type="submit" loading={create.isPending || update.isPending}>
            {goal ? tc('actions.save') : tc('actions.create')}
          </Button>
        </FormDialogFooter>
      </form>
    </FormDialog>
  )
}
