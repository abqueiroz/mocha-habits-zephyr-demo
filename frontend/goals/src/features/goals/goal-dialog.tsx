// From Mocha Habits (frontend/src/features/goals/goal-dialog.tsx), without
// challenge goals (whose schedule the challenge owns).
import { useState } from 'react'
import {
  Button,
  Chip,
  FormDatePicker,
  FormTextarea,
  FormTextInput,
  SegmentButton,
  Switch,
  Typography,
} from '@mocha/design-system'
import {
  Archive,
  ArchiveRestore,
  Bookmark,
  Check,
  ChevronDown,
  Globe,
  ListChecks,
  Lock,
  SlidersHorizontal,
  Sparkles,
  Target,
  Trash2,
  X,
} from 'lucide-react'
import { DeleteDialog } from '@mocha-demo/ui'
import {
  FormDialog,
  FormDialogBody,
  FormDialogFooter,
} from '@mocha-demo/ui'
import { PeriodFields } from '@mocha-demo/ui'
import { translate } from '@mocha-demo/messages'
import { ApiError } from '@mocha-demo/api-client'
import { errorMessage } from '@mocha-demo/messages'
import { formatDay, formatNumber } from '@mocha-demo/messages'
import type {
  Goal,
  GoalInput,
  GoalObjectiveInput,
  Visibility,
} from '@mocha-demo/api-types'
import {
  useArchiveGoal,
  useDeleteGoal,
  useSaveGoal,
  useUnarchiveGoal,
} from './goals-api'
import {
  MAX_USER_GOAL_TEMPLATES,
  useUserGoalTemplates,
} from './user-goal-templates'
import { useT } from '@mocha-demo/messages'

const defaultObjective = (): GoalObjectiveInput => ({
  total: 200,
  pace: 10,
  unit: translate('goals:dialog.defaultUnit'),
})

const emptyGoal: GoalInput = {
  title: '',
  description: '',
  period: 'daily',
  target: 1,
  visibility: 'private',
  endDate: null,
  objective: null,
}

/** Built on use, so they come in the language the app is in. */
const quickSuggestions = (): Array<{ label: string; input: GoalInput }> => [
  {
    label: translate('goals:dialog.suggestions.read.label'),
    input: {
      title: translate('goals:dialog.suggestions.read.title'),
      description: '',
      period: 'daily',
      target: 1,
      visibility: 'private',
      endDate: null,
      objective: defaultObjective(),
    },
  },
  {
    label: translate('goals:dialog.suggestions.water.label'),
    input: {
      title: translate('goals:dialog.suggestions.water.title'),
      description: '',
      period: 'daily',
      target: 1,
      visibility: 'private',
      endDate: null,
      objective: null,
    },
  },
  {
    label: translate('goals:dialog.suggestions.workout.label'),
    input: {
      title: translate('goals:dialog.suggestions.workout.title'),
      description: '',
      period: 'weekly',
      target: 4,
      visibility: 'public',
      endDate: null,
      objective: null,
    },
  },
]

const toInput = (goal: Goal): GoalInput => ({
  title: goal.title,
  description: goal.description,
  period: goal.period,
  target: goal.target,
  visibility: goal.visibility,
  endDate: goal.endDate,
  objective: goal.objective
    ? {
        total: goal.objective.total,
        pace: goal.objective.pace,
        unit: goal.objective.unit,
      }
    : null,
})

interface GoalDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The goal to edit. Without it, the dialog creates a new one. */
  goal?: Goal
}

export function GoalDialog({ open, onOpenChange, goal }: GoalDialogProps) {
  const t = useT('goals')
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      icon={goal?.objective ? Target : ListChecks}
      badge={
        goal?.archivedAt ? (
          <Chip size="sm" variant="subtle" color="default" label={t('dialog.archived')} />
        ) : undefined
      }
      title={goal ? t('dialog.editTitle') : t('dialog.newTitle')}
      description={t('dialog.description')}
    >
      {open && <GoalForm goal={goal} onClose={() => onOpenChange(false)} />}
    </FormDialog>
  )
}

function GoalForm({ goal, onClose }: { goal?: Goal; onClose: () => void }) {
  const t = useT(['goals', 'common'])
  const [suggestions] = useState(quickSuggestions)
  const [form, setForm] = useState<GoalInput>(goal ? toInput(goal) : emptyGoal)
  const [confirming, setConfirming] = useState(false)
  const [saveAsTemplate, setSaveAsTemplate] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(
    Boolean(goal?.description || goal?.endDate),
  )
  const userTemplates = useUserGoalTemplates()
  const save = useSaveGoal(goal?.id)
  const remove = useDeleteGoal()
  const archive = useArchiveGoal()
  const unarchive = useUnarchiveGoal()
  const isArchived = Boolean(goal?.archivedAt)

  const fieldErrors =
    save.error instanceof ApiError ? save.error.fieldErrors : {}
  const hasFieldErrors = Object.keys(fieldErrors).length > 0

  const update = (changes: Partial<GoalInput>) => {
    save.reset()
    setForm((current) => ({ ...current, ...changes }))
  }

  const updateObjective = (changes: Partial<GoalObjectiveInput>) => {
    if (!form.objective) return
    update({ objective: { ...form.objective, ...changes } })
  }

  const plannedSessions = form.objective
    ? Math.ceil(form.objective.total / Math.max(1, form.objective.pace))
    : 0

  const activeAdvancedCount =
    (form.description.trim() ? 1 : 0) +
    (form.endDate ? 1 : 0) +
    (saveAsTemplate ? 1 : 0)

  return (
    <form
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        save.mutate(form, {
          onSuccess: () => {
            if (!goal && saveAsTemplate && !userTemplates.isFull)
              userTemplates.add(form)
            onClose()
          },
        })
      }}
    >
      <FormDialogBody className="gap-4 py-5">
        {/* Compact quick-fill bar for new goals */}
        {!goal && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1.5">
              {userTemplates.templates.length > 0 ? (
                <Bookmark className="size-3.5 text-primary-main" aria-hidden />
              ) : (
                <Sparkles className="size-3.5 text-primary-main" aria-hidden />
              )}
              <Typography as="span" variant="caption" color="secondary">
                {userTemplates.templates.length > 0
                  ? t('dialog.templatesAndSuggestions')
                  : t('dialog.quickFill')}
              </Typography>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {userTemplates.templates.map((tpl) => {
                const isSelected = form.title === tpl.input.title
                return (
                  <div
                    key={tpl.id}
                    className={`inline-flex max-w-full items-center rounded-lg border text-xs transition-colors ${
                      isSelected
                        ? 'border-primary-main bg-primary-subtle/30 text-primary-main'
                        : 'border-outline-1 bg-surface-2/50 text-content-primary hover:border-outline-2 hover:bg-surface-2'
                    }`}
                  >
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => update(tpl.input)}
                      className="inline-flex cursor-pointer items-center gap-1.5 truncate px-2.5 py-1.5 font-medium"
                    >
                      <Bookmark className="size-3 shrink-0" aria-hidden />
                      <span className="truncate">{tpl.input.title}</span>
                      {isSelected && <Check className="size-3 shrink-0" aria-hidden />}
                    </button>
                    <button
                      type="button"
                      aria-label={t('dialog.deleteTemplate', { title: tpl.input.title })}
                      onClick={() => userTemplates.remove(tpl.id)}
                      className=" mr-1 flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-content-secondary hover:bg-surface-3 hover:text-content-primary"
                    >
                      <X className="size-3" aria-hidden />
                    </button>
                  </div>
                )
              })}

              {suggestions.map((item) => {
                const isSelected = form.title === item.input.title
                return (
                  <button
                    key={item.label}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => update(item.input)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      isSelected
                        ? 'border-primary-main bg-primary-subtle/30 text-primary-main'
                        : 'border-outline-1 bg-surface-2/35 text-content-secondary hover:border-outline-2 hover:bg-surface-2 hover:text-content-primary'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isSelected && <Check className="size-3 shrink-0" aria-hidden />}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* 1. Goal title */}
        <FormTextInput
          size="full"
          label={t('dialog.titleLabel')}
          placeholder={t('dialog.titlePlaceholder')}
          maxLength={80}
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
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col gap-1.5">
            <Typography as="span" variant="caption" color="secondary">
              {t('dialog.trackingLabel')}
            </Typography>
            <SegmentButton
              fullWidth
              size="sm"
              options={[
                { value: 'simple', label: t('dialog.trackingSimple') },
                { value: 'objective', label: t('dialog.trackingObjective') },
              ]}
              value={form.objective ? 'objective' : 'simple'}
              onChange={(mode) =>
                update({
                  objective: mode === 'objective' ? defaultObjective() : null,
                })
              }
            />
          </div>

          {form.objective && (
            <div className="flex flex-col gap-3 rounded-xl border border-outline-1 bg-surface-2/40 p-3.5">
              <div className="grid gap-2.5 sm:grid-cols-3">
                <FormTextInput
                  size="full"
                  label={t('dialog.perCheckIn')}
                  type="number"
                  min={1}
                  max={form.objective.total}
                  value={form.objective.pace}
                  onChange={(event) =>
                    updateObjective({ pace: event.target.valueAsNumber || 1 })
                  }
                />
                <FormTextInput
                  size="full"
                  label={t('dialog.objectiveTotal')}
                  type="number"
                  min={1}
                  max={1_000_000}
                  value={form.objective.total}
                  onChange={(event) =>
                    updateObjective({
                      total: event.target.valueAsNumber || 1,
                    })
                  }
                />
                <FormTextInput
                  size="full"
                  label={t('dialog.unit')}
                  placeholder={t('dialog.unitPlaceholder')}
                  maxLength={30}
                  value={form.objective.unit}
                  onChange={(event) =>
                    updateObjective({ unit: event.target.value })
                  }
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-1 px-3 py-2">
                <Typography as="span" variant="caption" color="secondary">
                  {t('dialog.forecast')}
                </Typography>
                <Chip
                  size="sm"
                  variant="subtle"
                  color="info"
                  label={t('dialog.sessions', {
                    count: plannedSessions,
                    amount: `${formatNumber(form.objective.pace)}${form.objective.unit ? ` ${form.objective.unit}` : ''}`,
                  })}
                />
              </div>
              {fieldErrors.objective?.[0] && (
                <Typography as="p" variant="caption" color="error">
                  {fieldErrors.objective[0]}
                </Typography>
              )}
            </div>
          )}
        </div>

        {/* 4. Compact Visibility selector */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <Typography as="span" variant="caption" color="secondary">
              {t('dialog.visibility')}
            </Typography>
            <span className="inline-flex items-center gap-1 text-xs text-content-secondary">
              {form.visibility === 'public' ? (
                <>
                  <Globe className="size-3 text-primary-main" aria-hidden />
                  {t('dialog.visiblePublic')}
                </>
              ) : (
                <>
                  <Lock className="size-3" aria-hidden />
                  {t('dialog.visiblePrivate')}
                </>
              )}
            </span>
          </div>
          <SegmentButton
            fullWidth
            size="sm"
            options={[
              { value: 'private', label: t('dialog.private') },
              { value: 'public', label: t('dialog.public') },
            ]}
            value={form.visibility}
            onChange={(value) => update({ visibility: value as Visibility })}
          />
        </div>

        {/* 5. Collapsible Optional Settings */}
        <div className="rounded-xl border border-outline-1 bg-surface-2/30">
          <button
            type="button"
            aria-expanded={showAdvanced || Boolean(fieldErrors.description?.[0])}
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-surface-2/60"
          >
            <div className="flex min-w-0 items-center gap-2">
              <SlidersHorizontal
                className="size-4 shrink-0 text-content-secondary"
                aria-hidden
              />
              <Typography as="span" variant="body-2" weight="medium">
                {goal ? t('dialog.extras') : t('dialog.extrasWithTemplate')}
              </Typography>
              {activeAdvancedCount > 0 && (
                <Chip
                  size="sm"
                  variant="subtle"
                  color="info"
                  label={t('dialog.activeExtras', { count: activeAdvancedCount })}
                />
              )}
            </div>
            <ChevronDown
              className={`size-4 shrink-0 text-content-secondary transition-transform duration-200 ${
                showAdvanced || Boolean(fieldErrors.description?.[0])
                  ? 'rotate-180'
                  : ''
              }`}
              aria-hidden
            />
          </button>

          {(showAdvanced || Boolean(fieldErrors.description?.[0])) && (
            <div className="flex flex-col gap-3.5 border-t border-outline-1 p-3.5">
              <FormTextarea
                label={t('dialog.descriptionLabel')}
                size="full"
                rows={2}
                maxLength={500}
                placeholder={t('dialog.descriptionPlaceholder')}
                value={form.description}
                error={fieldErrors.description?.[0]}
                onChange={(event) =>
                  update({ description: event.target.value })
                }
              />

              <div className="flex flex-col gap-1.5">
                <FormDatePicker
                  label={t('dialog.endDateLabel')}
                  placeholder={t('dialog.endDatePlaceholder')}
                  disablePast
                  value={form.endDate}
                  onValueChange={(endDate) => update({ endDate })}
                />
                {form.endDate && (
                  <div className="flex items-center justify-between">
                    <Typography as="span" variant="caption" color="secondary">
                      {t('dialog.endsOn', { date: formatDay(form.endDate) })}
                    </Typography>
                    <Button
                      type="button"
                      variant="text"
                      size="sm"
                      onClick={() => update({ endDate: null })}
                    >
                      {t('dialog.removeEndDate')}
                    </Button>
                  </div>
                )}
              </div>

              {!goal && (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-outline-1 bg-surface-1 px-3 py-2.5">
                  <div className="min-w-0">
                    <Typography as="p" variant="body-2" weight="medium">
                      {t('dialog.saveTemplate')}
                    </Typography>
                    <Typography as="p" variant="caption" color="secondary">
                      {userTemplates.isFull
                        ? t('dialog.templateLimit', { count: MAX_USER_GOAL_TEMPLATES })
                        : t('dialog.templateHint')}
                    </Typography>
                  </div>
                  <Switch
                    checked={saveAsTemplate && !userTemplates.isFull}
                    disabled={userTemplates.isFull}
                    aria-label={t('dialog.saveTemplateAria')}
                    onCheckedChange={setSaveAsTemplate}
                  />
                </div>
              )}
            </div>
          )}
        </div>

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
                loading={archive.isPending || unarchive.isPending}
                leftIcon={
                  isArchived ? (
                    <ArchiveRestore className="size-4" aria-hidden />
                  ) : (
                    <Archive className="size-4" aria-hidden />
                  )
                }
                onClick={() =>
                  isArchived
                    ? unarchive.mutate(goal.id, { onSuccess: onClose })
                    : archive.mutate(goal.id, { onSuccess: onClose })
                }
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
          onConfirm={() => remove.mutate(goal.id, { onSuccess: onClose })}
        />
      )}
    </form>
  )
}
