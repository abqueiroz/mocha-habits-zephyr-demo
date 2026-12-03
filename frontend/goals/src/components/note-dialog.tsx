import { Button, FormTextarea } from '@mocha/design-system'
import { checkInBodySchema, type GoalView } from '@mocha-demo/api-types'
import { common, errorMessage, translateMessage } from '@mocha-demo/i18n'
import { FormDialog, FormDialogBody, FormDialogFooter } from '@mocha-demo/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { NotebookPen } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useSaveNote } from '../hooks/use-check-in'
import { goalsText } from '../i18n'

/** Today's note on a goal. Mount only while open. */
export function NoteDialog({ goal, onClose }: { goal: GoalView; onClose: () => void }) {
  const t = goalsText.useT()
  const tc = common.useT()
  const save = useSaveNote()
  const form = useForm({
    resolver: zodResolver(checkInBodySchema),
    defaultValues: { note: goal.todayNote },
  })
  const error = form.formState.errors.note?.message

  const submit = form.handleSubmit(({ note }) => save.mutate({ id: goal.id, note: note ?? '' }, { onSuccess: onClose }))

  return (
    <FormDialog
      open
      onOpenChange={(open) => !open && onClose()}
      size="sm"
      icon={NotebookPen}
      title={t('note.title')}
      description={t('note.description', { title: goal.title })}
    >
      <form onSubmit={submit} noValidate className="gl:flex gl:min-h-0 gl:flex-1 gl:flex-col">
        <FormDialogBody>
          <FormTextarea
            label={t('note.label')}
            placeholder={t('note.placeholder')}
            size="full"
            rows={3}
            maxLength={280}
            autoFocus
            error={error ? translateMessage(error) : save.isError ? errorMessage(save.error) : undefined}
            {...form.register('note')}
          />
        </FormDialogBody>
        <FormDialogFooter>
          <Button variant="outlined-secondary" onClick={onClose}>
            {tc('actions.cancel')}
          </Button>
          <Button type="submit" loading={save.isPending}>
            {tc('actions.save')}
          </Button>
        </FormDialogFooter>
      </form>
    </FormDialog>
  )
}
