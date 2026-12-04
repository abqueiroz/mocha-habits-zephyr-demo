import { useState } from 'react'
import { Typography } from '@mocha/design-system'
import { Bookmark, Check, Sparkles, X } from 'lucide-react'
import { useT } from '@mocha-demo/messages'
import type { GoalInput } from '@mocha-demo/api-types'
import type { UserGoalTemplate } from '../../../hooks'
import { quickSuggestions } from '../constants'

interface QuickFillBarProps {
  /** The title in the form, to mark the template or suggestion it came from. */
  title: string
  templates: UserGoalTemplate[]
  onFill: (input: GoalInput) => void
  onRemoveTemplate: (id: string) => void
}

/** The person's saved templates and a few suggestions, for a new goal. */
export function QuickFillBar({ title, templates, onFill, onRemoveTemplate }: QuickFillBarProps) {
  const t = useT('goals')
  const [suggestions] = useState(quickSuggestions)

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1.5">
        {templates.length > 0 ? (
          <Bookmark className="size-3.5 text-primary-main" aria-hidden />
        ) : (
          <Sparkles className="size-3.5 text-primary-main" aria-hidden />
        )}
        <Typography as="span" variant="caption" color="secondary">
          {templates.length > 0
            ? t('dialog.templatesAndSuggestions')
            : t('dialog.quickFill')}
        </Typography>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {templates.map((tpl) => {
          const isSelected = title === tpl.input.title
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
                onClick={() => onFill(tpl.input)}
                className="inline-flex cursor-pointer items-center gap-1.5 truncate px-2.5 py-1.5 font-medium"
              >
                <Bookmark className="size-3 shrink-0" aria-hidden />
                <span className="truncate">{tpl.input.title}</span>
                {isSelected && <Check className="size-3 shrink-0" aria-hidden />}
              </button>
              <button
                type="button"
                aria-label={t('dialog.deleteTemplate', { title: tpl.input.title })}
                onClick={() => onRemoveTemplate(tpl.id)}
                className=" mr-1 flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-content-secondary hover:bg-surface-3 hover:text-content-primary"
              >
                <X className="size-3" aria-hidden />
              </button>
            </div>
          )
        })}

        {suggestions.map((item) => {
          const isSelected = title === item.input.title
          return (
            <button
              key={item.label}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onFill(item.input)}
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
  )
}
