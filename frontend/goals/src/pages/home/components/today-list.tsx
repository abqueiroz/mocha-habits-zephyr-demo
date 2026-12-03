import { Button, Checkbox, Chip, Typography } from '@mocha/design-system'
import type { GoalView } from '@mocha-demo/api-types'
import { SectionCard } from '@mocha-demo/ui'
import { MessageSquareText, NotebookPen } from 'lucide-react'
import { useState } from 'react'
import { cadenceLabel, progressLabel } from '../../../components/goal-caption'
import { NoteDialog } from '../../../components/note-dialog'
import { goalsText } from '../../../i18n'

type Section = 'pending' | 'done' | 'periodDone'

function TodayRow({
  goal,
  done,
  section,
  onToggle,
  onNote,
}: {
  goal: GoalView
  done: boolean
  section: Section
  onToggle: () => void
  onNote: () => void
}) {
  const t = goalsText.useT()
  const progress = progressLabel(goal)
  return (
    <li className="flex min-h-14 items-center gap-3 py-2">
      <Checkbox checked={done} onCheckedChange={onToggle} aria-label={t('home.today.check', { title: goal.title })} />
      <div className="min-w-0 flex-1">
        <Typography
          as="p"
          variant="body-1"
          weight="medium"
          className={done ? 'truncate text-content-secondary line-through' : 'truncate'}
        >
          {goal.title}
        </Typography>
        <Typography as="p" variant="caption" color="secondary" className="truncate">
          {[cadenceLabel(goal), progress].filter(Boolean).join(' · ')}
        </Typography>
        {done && goal.todayNote && (
          <Typography as="p" variant="caption" className="mt-0.5 flex items-center gap-1 truncate">
            <MessageSquareText className="size-3 shrink-0" aria-hidden />
            {goal.todayNote}
          </Typography>
        )}
      </div>
      {section === 'periodDone' && <Chip size="sm" variant="subtle" color="success" label={t('home.today.periodDone')} />}
      {done && (
        <Button
          variant="text"
          size="icon-sm"
          onClick={onNote}
          aria-label={t(goal.todayNote ? 'home.today.editNote' : 'home.today.addNote', { title: goal.title })}
        >
          <NotebookPen aria-hidden />
        </Button>
      )}
    </li>
  )
}

/**
 * Today's goals in three groups: to do, done, and goals whose period target is
 * already met (a 3×-a-week goal done three times needs nothing more this week).
 */
export function TodayList({
  goals,
  isDone,
  onToggle,
}: {
  goals: GoalView[]
  isDone: (goal: GoalView) => boolean
  onToggle: (goal: GoalView) => void
}) {
  const t = goalsText.useT()
  const [noteFor, setNoteFor] = useState<GoalView | null>(null)

  // A goal stays in the group it was in when the page settled: grouping by the
  // optimistic state would make a row jump away from under the finger.
  const sections: Record<Section, GoalView[]> = { pending: [], done: [], periodDone: [] }
  for (const goal of goals) {
    if (goal.doneToday) sections.done.push(goal)
    else if (goal.progress.completed) sections.periodDone.push(goal)
    else sections.pending.push(goal)
  }

  return (
    <SectionCard title={t('home.today.title')} description={t('home.today.description')}>
      {sections.pending.length === 0 && (
        <Typography as="p" variant="body-2" weight="medium" className="rounded-lg bg-primary-subtle/40 px-3 py-2.5 text-primary-bold">
          {t('home.today.allDone')}
        </Typography>
      )}
      {(['pending', 'done', 'periodDone'] as const).map(
        (section) =>
          sections[section].length > 0 && (
            <section key={section} aria-label={t(`home.today.${section}`)}>
              <Typography as="h3" variant="caption" weight="medium" color="secondary" className="tracking-wide uppercase">
                {t(`home.today.${section}`)} · {sections[section].length}
              </Typography>
              <ul className="divide-y divide-outline-1">
                {sections[section].map((goal) => (
                  <TodayRow
                    key={goal.id}
                    goal={goal}
                    section={section}
                    done={isDone(goal)}
                    onToggle={() => onToggle(goal)}
                    onNote={() => setNoteFor(goal)}
                  />
                ))}
              </ul>
            </section>
          ),
      )}
      {noteFor && <NoteDialog goal={noteFor} onClose={() => setNoteFor(null)} />}
    </SectionCard>
  )
}
