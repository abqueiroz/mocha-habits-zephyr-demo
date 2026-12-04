import {
  Button,
  Chip,
  FormDatePicker,
  FormTextarea,
  Switch,
  Typography,
} from '@mocha/design-system'
import { ChevronDown, SlidersHorizontal } from 'lucide-react'
import { formatDay, useT } from '@mocha-demo/messages'
import type { GoalInput } from '@mocha-demo/api-types'
import { MAX_USER_GOAL_TEMPLATES } from '../../../hooks'
import { DESCRIPTION_MAX_LENGTH } from '../constants'

interface AdvancedOptionsProps {
  /** Editing an existing goal: no "save as template". */
  isEditing: boolean
  expanded: boolean
  onToggle: () => void
  activeCount: number
  description: string
  descriptionError?: string
  endDate: GoalInput['endDate']
  onChange: (changes: Partial<GoalInput>) => void
  saveAsTemplate: boolean
  templatesFull: boolean
  onSaveAsTemplateChange: (checked: boolean) => void
}

/** The collapsible extras: description, end date and "save as template". */
export function AdvancedOptions({
  isEditing,
  expanded,
  onToggle,
  activeCount,
  description,
  descriptionError,
  endDate,
  onChange,
  saveAsTemplate,
  templatesFull,
  onSaveAsTemplateChange,
}: AdvancedOptionsProps) {
  const t = useT('goals')

  return (
    <div className="rounded-xl border border-outline-1 bg-surface-2/30">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-surface-2/60"
      >
        <div className="flex min-w-0 items-center gap-2">
          <SlidersHorizontal
            className="size-4 shrink-0 text-content-secondary"
            aria-hidden
          />
          <Typography as="span" variant="body-2" weight="medium">
            {isEditing ? t('dialog.extras') : t('dialog.extrasWithTemplate')}
          </Typography>
          {activeCount > 0 && (
            <Chip
              size="sm"
              variant="subtle"
              color="info"
              label={t('dialog.activeExtras', { count: activeCount })}
            />
          )}
        </div>
        <ChevronDown
          className={`size-4 shrink-0 text-content-secondary transition-transform duration-200 ${
            expanded ? 'rotate-180' : ''
          }`}
          aria-hidden
        />
      </button>

      {expanded && (
        <div className="flex flex-col gap-3.5 border-t border-outline-1 p-3.5">
          <FormTextarea
            label={t('dialog.descriptionLabel')}
            size="full"
            rows={2}
            maxLength={DESCRIPTION_MAX_LENGTH}
            placeholder={t('dialog.descriptionPlaceholder')}
            value={description}
            error={descriptionError}
            onChange={(event) => onChange({ description: event.target.value })}
          />

          <div className="flex flex-col gap-1.5">
            <FormDatePicker
              label={t('dialog.endDateLabel')}
              placeholder={t('dialog.endDatePlaceholder')}
              disablePast
              value={endDate}
              onValueChange={(next) => onChange({ endDate: next })}
            />
            {endDate && (
              <div className="flex items-center justify-between">
                <Typography as="span" variant="caption" color="secondary">
                  {t('dialog.endsOn', { date: formatDay(endDate) })}
                </Typography>
                <Button
                  type="button"
                  variant="text"
                  size="sm"
                  onClick={() => onChange({ endDate: null })}
                >
                  {t('dialog.removeEndDate')}
                </Button>
              </div>
            )}
          </div>

          {!isEditing && (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-outline-1 bg-surface-1 px-3 py-2.5">
              <div className="min-w-0">
                <Typography as="p" variant="body-2" weight="medium">
                  {t('dialog.saveTemplate')}
                </Typography>
                <Typography as="p" variant="caption" color="secondary">
                  {templatesFull
                    ? t('dialog.templateLimit', { count: MAX_USER_GOAL_TEMPLATES })
                    : t('dialog.templateHint')}
                </Typography>
              </div>
              <Switch
                checked={saveAsTemplate && !templatesFull}
                disabled={templatesFull}
                aria-label={t('dialog.saveTemplateAria')}
                onCheckedChange={onSaveAsTemplateChange}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
