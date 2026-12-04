import { useState } from 'react'
import {
  Button,
  FormTextInput,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Typography,
} from '@mocha/design-system'
import { MessageSquarePlus } from 'lucide-react'
import { useT } from '@mocha-demo/messages'
import type { Goal } from '@mocha-demo/api-types'

const NOTE_MAX_LENGTH = 280

interface QuickNotePopoverProps {
  goal: Goal
  onSave: (note: string) => void
}

/** Completes the goal for today with a note. */
export function QuickNotePopover({ goal, onSave }: QuickNotePopoverProps) {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState(goal.todayNote ?? '')
  const t = useT(['home', 'common'])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="text"
          size="icon-sm"
          title={goal.todayNote ? t('today.noteTitle', { note: goal.todayNote }) : t('today.addNote')}
          aria-label={t('today.noteFor', { title: goal.title })}
        >
          <MessageSquarePlus
            className={`size-4 ${goal.todayNote ? 'text-primary-main' : ''}`}
            aria-hidden
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={6}
        className="w-72 flex-col items-stretch gap-2.5 rounded-xl border border-outline-1 p-3"
      >
        <Typography as="p" variant="caption" weight="semibold">
          {t('today.completeWithNote')}
        </Typography>
        <FormTextInput
          size="full"
          placeholder={t('today.notePlaceholder')}
          maxLength={NOTE_MAX_LENGTH}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <div className="flex justify-end gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="text"
            onClick={() => setOpen(false)}
          >
            {t('common:actions.cancel')}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              onSave(note.trim())
              setOpen(false)
            }}
          >
            {t('today.save')}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
