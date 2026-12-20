import FocusTimer from './FocusTimer'

// Study Hub shell. Only the focus timer lives here for now; the other spaces
// will be shaped one at a time.
export default function StudyHub({
  sessions,
  timer,
  alarm,
  focusTasks,
  onToggleFocusTarget,
}) {
  return (
    <div>
      <header className="fx-stagger mb-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.4em] text-cream-200/70">
          Study Hub
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold leading-none tracking-tight text-cream-100 sm:text-5xl">
          A little time, held gently
        </h1>
      </header>

      <FocusTimer
        embedded
        tasks={focusTasks}
        toggleTask={onToggleFocusTarget}
        sessions={sessions}
        timer={timer}
        alarm={alarm}
      />
    </div>
  )
}
