import { useMemo } from 'react'
import { todayStr } from '../hooks/useTasks'
import { formatStudyMinutes, getStudyOverview } from '../lib/study'
import FocusTimer from './FocusTimer'
import {
  BackIcon,
  CardsIcon,
  FocusIcon,
  PlanIcon,
  StudyNotesIcon,
} from './StudyHubIcons'
import { StudyFocusDetails, StudyStats } from './StudyFocus'
import StudyPlan from './StudyPlan'
import StudyCards from './StudyCards'
import StudyNotes from './StudyNotes'

const TABS = [
  {
    id: 'plan',
    label: 'Plan',
    icon: PlanIcon,
    title: 'Your study plan',
    copy: 'Subjects, weekly session goals and exam dates in one calm view.',
  },
  {
    id: 'focus',
    label: 'Focus',
    icon: FocusIcon,
    title: 'A little time, held gently',
    copy: 'Pick a subject or task, turn the hourglass, and give one thing your full attention.',
  },
  {
    id: 'cards',
    label: 'Cards',
    icon: CardsIcon,
    title: 'One card at a time',
    copy: 'Question on the front, answer on the back. Flip through and see what sticks.',
  },
  {
    id: 'notes',
    label: 'Notes',
    icon: StudyNotesIcon,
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
  onTab,
  onExit,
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
      <div className="sticky top-2 z-30 mb-5 flex items-center gap-2">
        {onExit && (
          <button
            type="button"
            onClick={onExit}
            aria-label="Leave Study Hub and return to My Peace"
            title="Back to My Peace"
            className="glass fx-rise flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-wine-700 transition-colors hover:bg-white/55 sm:h-10 sm:w-auto sm:gap-1 sm:px-3"
          >
            <BackIcon />
            <span className="hidden text-xs font-semibold sm:inline">
              My Peace
            </span>
          </button>
        )}
        <div
          role="group"
          aria-label="Switch between Study Hub sections"
          className="glass fx-rise flex min-w-0 flex-1 items-center gap-1 rounded-full p-1.5 sm:w-auto sm:flex-none"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const selected = active.id === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (!selected) onTab?.(id)
                }}
                aria-pressed={selected}
                className={`inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[11px] font-semibold transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/60 min-[400px]:gap-2 min-[400px]:px-3.5 sm:min-h-9 sm:flex-none sm:px-4 sm:text-xs ${
                  selected
                    ? 'bg-gradient-to-b from-wine-600 to-wine-800 text-cream-100 shadow-[0_10px_22px_-12px_rgba(58,0,12,0.85),inset_0_1px_0_rgba(255,255,255,0.22)]'
                    : 'text-wine-700 hover:bg-white/55'
                }`}
              >
                <Icon className="hidden h-4 w-4 min-[400px]:block" />
                {label}
              </button>
            )
          })}
        </div>
      </div>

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
