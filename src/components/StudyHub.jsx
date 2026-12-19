import { useMemo } from 'react'
import { todayStr } from '../hooks/useTasks'
import { formatStudyMinutes, getStudyOverview } from '../lib/study'
import FocusTimer from './FocusTimer'
import { StudyFocusDetails, StudyStats } from './StudyFocus'
import StudyPlan from './StudyPlan'
import StudyCards from './StudyCards'
import StudyNotes from './StudyNotes'

const TABS = [
  {
    id: 'plan',
    label: 'Plan',
    title: 'Your study plan',
    copy: 'Subjects, weekly session goals and exam dates in one calm view.',
  },
  {
    id: 'focus',
    label: 'Focus',
    title: 'A little time, held gently',
    copy: 'Pick a subject or task, turn the hourglass, and give one thing your full attention.',
  },
  {
    id: 'cards',
    label: 'Cards',
    title: 'One card at a time',
    copy: 'Question on the front, answer on the back. Flip through and see what sticks.',
  },
  {
    id: 'notes',
    label: 'Notes',
    title: 'The study shelf',
    copy: 'Quick notes for class. Capture the thought now, tidy it later.',
  },
]

function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

// Study Hub: subjects and tasks, the focus timer with study stats, flashcard
// review and a study notes shelf. A single dock entry opens it and the sticky
// glass switch moves between the four spaces without leaving the section.
export default function StudyHub({
  tab = 'plan',
  study,
  sessions,
  timer,
  focusTasks,
  onToggleFocusTarget,
  onAddAgendaTask,
  onNavigate,
}) {
  const today = todayStr()
  const {
    subjects,
    tasks,
    cards,
    notes,
    addSubject,
    updateSubject,
    deleteSubject,
    addTask,
    toggleTask,
    deleteTask,
    addCard,
    updateCard,
    deleteCard,
    reviewCard,
    addNote,
    updateNote,
    deleteNote,
  } = study

  const overview = useMemo(
    () => getStudyOverview({ sessions, subjects, today }),
    [sessions, subjects, today]
  )

  const openTasks = tasks.filter((task) => !task.done).length

  const counts = {
    plan: `${plural(subjects.length, 'subject')} · ${openTasks} open`,
    focus: `${formatStudyMinutes(overview.todayMinutes)} today`,
    cards: plural(cards.length, 'card'),
    notes: plural(notes.length, 'note'),
  }

  const active = TABS.find((entry) => entry.id === tab) ?? TABS[0]

  return (
    <div>
      <header className="fx-stagger mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.4em] text-cream-200/70">
            Study Hub
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold leading-none tracking-tight text-cream-100 sm:text-5xl">
            {active.title}
          </h1>
          <p className="mt-3 max-w-xl text-sm text-cream-200/80">
            {active.copy}
          </p>
        </div>
        <p className="rounded-full border border-white/25 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream-200/70">
          {counts[active.id]}
        </p>
      </header>

      <div role="region" aria-label={`${active.label} panel`}>
        {active.id === 'plan' && (
          <StudyPlan
            subjects={subjects}
            tasks={tasks}
            overview={overview}
            addSubject={addSubject}
            updateSubject={updateSubject}
            deleteSubject={deleteSubject}
            addTask={addTask}
            toggleTask={toggleTask}
            deleteTask={deleteTask}
            onAddAgendaTask={onAddAgendaTask}
            onNavigate={onNavigate}
          />
        )}

        {active.id === 'focus' && (
          <>
            <StudyStats overview={overview} />
            <FocusTimer
              embedded
              tasks={focusTasks}
              toggleTask={onToggleFocusTarget}
              sessions={sessions}
              timer={timer}
            />
            <StudyFocusDetails
              overview={overview}
              sessions={sessions}
              subjects={subjects}
            />
          </>
        )}

        {active.id === 'cards' && (
          <StudyCards
            cards={cards}
            subjects={subjects}
            addCard={addCard}
            updateCard={updateCard}
            deleteCard={deleteCard}
            reviewCard={reviewCard}
          />
        )}

        {active.id === 'notes' && (
          <StudyNotes
            notes={notes}
            subjects={subjects}
            addNote={addNote}
            updateNote={updateNote}
            deleteNote={deleteNote}
          />
        )}
      </div>
    </div>
  )
}
