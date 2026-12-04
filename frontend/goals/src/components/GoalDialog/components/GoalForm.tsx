import { Button, FormTextInput, Typography } from '@mocha/design-system'
import { Archive, ArchiveRestore, Trash2 } from 'lucide-react'
import { DeleteDialog, FormDialogBody, FormDialogFooter, PeriodFields } from '@mocha-demo/ui'
import { errorMessage, useT } from '@mocha-demo/messages'
import type { Goal } from '@mocha-demo/api-types'
import { TITLE_MAX_LENGTH } from '../constants'
import { useGoalForm } from '../hooks/useGoalForm'
import { AdvancedOptions } from './AdvancedOptions'
import { QuickFillBar } from './QuickFillBar'
import { TrackingFields } from './TrackingFields'
import { VisibilityField } from './VisibilityField'

export function GoalForm({ goal, onClose }: { goal?: Goal; onClose: () => void }) {
  const t = useT(['goals', 'common'])
  const {
    form,
    update,
    updateObjective,
    fieldErrors,
    hasFieldErrors,
    plannedSessions,
    activeAdvancedCount,
    advancedExpanded,
    toggleAdvanced,
    saveAsTemplate,
    setSaveAsTemplate,
    userTemplates,
    confirming,
    setConfirming,
    isArchived,
    save,
    remove,
    isArchiving,
    handleSubmit,
    toggleArchived,
    confirmDelete,
  } = useGoalForm({ goal, onClose })

  return (
    <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
      <FormDialogBody className="gap-4 py-5">
        {/* Compact quick-fill bar for new goals */}
        {!goal && (
          <QuickFillBar
            title={form.title}
            templates={userTemplates.templates}
            onFill={update}
            onRemoveTemplate={userTemplates.remove}
          />
        )}

        {/* 1. Goal title */}
        <FormTextInput
          size="full"
          label={t('dialog.titleLabel')}
          placeholder={t('dialog.titlePlaceholder')}
          maxLength={TITLE_MAX_LENGTH}
          autoFocus={!goal}
          value={form.title}
          error={fieldErrors.title?.[0]}
          onChange={(event) => update({ title: event.target.value })}
        />

        {/* 2. Frequency */}
        <PeriodFields
          period={form.period}
          target={form.target}
          size="sm"
          error={fieldErrors.target?.[0]}
          onChange={update}
        />

        {/* 3. Goal Type (Simple Check-in vs Numeric Objective) */}
        <TrackingFields
          objective={form.objective}
          plannedSessions={plannedSessions}
          error={fieldErrors.objective?.[0]}
          onChange={update}
          onObjectiveChange={updateObjective}
        />

        {/* 4. Compact Visibility selector */}
        <VisibilityField
          value={form.visibility}
          onChange={(visibility) => update({ visibility })}
        />

        {/* 5. Collapsible Optional Settings */}
        <AdvancedOptions
          isEditing={Boolean(goal)}
          expanded={advancedExpanded}
          onToggle={toggleAdvanced}
          activeCount={activeAdvancedCount}
          description={form.description}
          descriptionError={fieldErrors.description?.[0]}
          endDate={form.endDate}
          onChange={update}
          saveAsTemplate={saveAsTemplate}
          templatesFull={userTemplates.isFull}
          onSaveAsTemplateChange={setSaveAsTemplate}
        />

        {save.isError && !hasFieldErrors && (
          <Typography as="p" variant="body-2" color="error" role="alert">
            {errorMessage(save.error)}
          </Typography>
        )}
      </FormDialogBody>

      <FormDialogFooter
        leading={
          goal ? (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="text-error"
                size="sm"
                leftIcon={<Trash2 className="size-4" aria-hidden />}
                onClick={() => setConfirming(true)}
              >
                {t('dialog.delete')}
              </Button>
              <Button
                type="button"
                variant="text"
                size="sm"
                loading={isArchiving}
                leftIcon={
                  isArchived ? (
                    <ArchiveRestore className="size-4" aria-hidden />
                  ) : (
                    <Archive className="size-4" aria-hidden />
                  )
                }
                onClick={toggleArchived}
              >
                {isArchived ? t('dialog.restore') : t('dialog.archive')}
              </Button>
            </div>
          ) : undefined
        }
      >
        <Button type="button" variant="text" onClick={onClose}>
          {t('common:actions.cancel')}
        </Button>
        <Button type="submit" loading={save.isPending}>
          {goal ? t('dialog.saveChanges') : t('dialog.create')}
        </Button>
      </FormDialogFooter>

      {goal && (
        <DeleteDialog
          open={confirming}
          onOpenChange={setConfirming}
          title={t('dialog.confirmDeleteTitle')}
          description={t('dialog.confirmDeleteDescription')}
          confirmLabel={t('dialog.confirmDelete')}
          loading={remove.isPending}
          onConfirm={confirmDelete}
        />
      )}
    </form>
  )
}
