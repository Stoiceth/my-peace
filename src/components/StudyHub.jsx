import FocusTimer from './FocusTimer'

const TABS = [
  { id: 'plan', label: 'Plan', title: 'Your study plan' },
  { id: 'focus', label: 'Focus', title: 'A little time, held gently' },
  { id: 'cards', label: 'Cards', title: 'One card at a time' },
  { id: 'notes', label: 'Notes', title: 'The study shelf' },
]

// Study Hub shell. Only the focus timer is filled in for now; each other
// section is a quiet page waiting for its own idea.
export default function StudyHub({
  tab = 'plan',
  sessions,
  timer,
  focusTasks,
  onToggleFocusTarget,
}) {
  const active = TABS.find((entry) => entry.id === tab) ?? TABS[0]

  return (
    <div>
      <header className="fx-stagger mb-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.4em] text-cream-200/70">
          Study Hub
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold leading-none tracking-tight text-cream-100 sm:text-5xl">
          {active.title}
        </h1>
      </header>

      <div role="region" aria-label={`${active.label} panel`}>
        {active.id === 'focus' ? (
          <FocusTimer
            embedded
            tasks={focusTasks}
            toggleTask={onToggleFocusTarget}
            sessions={sessions}
            timer={timer}
          />
        ) : (
          <div
            className="fx-rise rounded-[1.75rem] border border-dashed border-white/25 bg-white/10 px-4 py-16 text-center backdrop-blur-sm"
            style={{ '--fx-delay': '120ms' }}
          >
            <p className="font-serif text-xl italic text-cream-100/90">
              A quiet page for now.
            </p>
            <p className="mt-2 text-sm text-cream-200/70">
              Room to decide what belongs here.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
