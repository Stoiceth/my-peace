import { useEffect, useState } from 'react'
import { isOverdue, sortTasks, todayStr } from '../hooks/useTasks'
import { isSameDay } from '../hooks/useFocusSessions'
import Hourglass from './Hourglass'

const TAGLINES = [
  {
    lead: 'Everything that matters,',
    echo: 'held in one quiet place.',
  },
  {
    lead: 'A softer way to plan,',
    echo: 'a calmer way to finish.',
  },
  {
    lead: 'Make room for the day,',
    echo: 'and let the rest wait.',
  },
  {
    lead: 'Small steps, warm light,',
    echo: 'and a page for every thought.',
  },
  {
    lead: 'Your people, your work,',
    echo: 'and the hours between them.',
  },
  {
    lead: 'Slow down enough',
    echo: 'to hear your own agenda.',
  },
  {
    lead: 'Padayon lang,',
    echo: 'one gentle hour at a time.',
  },
  {
    lead: 'Kaya mo ’yan,',
    echo: 'one small page at a time.',
  },
  {
    lead: 'Less noise,',
    echo: 'more of what matters.',
  },
  {
    lead: 'Keep the day close,',
    echo: 'and the people closer.',
  },
  {
    lead: 'Begin where you are,',
    echo: 'with what you have.',
  },
  {
    lead: 'Not everything, not all at once,',
    echo: 'just the next quiet thing.',
  },
]

// Chosen once per page load, so a refresh brings a new line
// but moving between sections keeps the same one.
const TAGLINE = TAGLINES[Math.floor(Math.random() * TAGLINES.length)]

function greetingFor(hour) {
  if (hour < 5) return 'Still awake'
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function Count({ value, label }) {
  return (
    <div>
      <p className="font-serif text-2xl font-semibold leading-none text-wine-900">
        {value}
      </p>
      <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-wine-600">
        {label}
      </p>
    </div>
  )
}

export default function Hero({
  tasks,
  notes,
  images,
  sessions,
  quotes,
  name = '',
  onNavigate,
  onToggle,
}) {
  const [now, setNow] = useState(() => new Date())
  const today = todayStr()

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(id)
  }, [])

  const open = tasks.filter((task) => !task.completed)
  const dueToday = open.filter((task) => task.dueDate === today)
  const overdue = open.filter(isOverdue)
  const next = open
    .filter((task) => task.dueDate && task.dueDate >= today)
    .sort(sortTasks)
    .slice(0, 3)
  const doneToday = tasks
    .filter(
      (task) => task.completed && task.completedAt && isSameDay(task.completedAt, today)
    )
    .sort((a, b) => String(b.completedAt).localeCompare(String(a.completedAt)))
    .slice(0, 3)

  const todayMinutes = Math.round(
    sessions
      .filter((session) => isSameDay(session.endedAt, today))
      .reduce((sum, session) => sum + session.minutes, 0)
  )

  const latestNote = notes[0] ?? null
  const pinnedNote = notes.find((note) => note.pinned) ?? null
  const featureNote = pinnedNote ?? latestNote

  return (
    <div>
      <section className="fx-stagger mb-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.4em] text-cream-200/70">
          {greetingFor(now.getHours())}
          {name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ''}
        </p>
        <h1 className="mt-3 max-w-2xl font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-cream-100 sm:text-6xl">
          {TAGLINE.lead}
          <span className="block italic text-cream-200/90">
            {TAGLINE.echo}
          </span>
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-cream-200/80">
          Tasks, notes, your people, and a small hourglass for focus.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('study')}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-wine-500 to-wine-700 px-5 py-2.5 text-sm font-semibold text-cream-50 shadow-[0_16px_34px_-18px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.2)] transition-transform hover:-translate-y-0.5"
          >
            Start focus
          </button>
          <button
            type="button"
            onClick={() => onNavigate('notes')}
            className="rounded-full border border-white/40 bg-cream-100/90 px-5 py-2.5 text-sm font-medium text-wine-800 backdrop-blur-md transition-colors hover:bg-cream-50"
          >
            New note
          </button>
          <button
            type="button"
            onClick={() => onNavigate('agenda')}
            className="rounded-full border border-white/30 px-5 py-2.5 text-sm font-medium text-cream-100/90 transition-colors hover:bg-white/10"
          >
            Agenda
          </button>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="glass fx-stagger rounded-[1.75rem] p-5 lg:col-span-2 lg:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-wine-600">
                Your day
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold leading-tight text-wine-900">
                {now.toLocaleDateString(undefined, {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('agenda')}
              className="rounded-full border border-white/70 bg-white/40 px-3 py-1.5 text-xs font-medium text-wine-700 transition-colors hover:bg-white/70"
            >
              Calendar
            </button>
          </div>

          <div className="fx-stagger mt-4 flex gap-5 border-y border-white/50 py-3">
            <Count value={open.length} label="Open" />
            <Count value={dueToday.length} label="Due today" />
            <Count value={overdue.length} label="Overdue" />
            <Count value={tasks.length - open.length} label="Done" />
          </div>

          <ul className="fx-stagger mt-3 space-y-1.5">
            {next.map((task) => (
              <li
                key={task.id}
                className="flex items-center gap-3 rounded-xl px-1.5 py-1.5 transition-colors hover:bg-white/30"
              >
                <button
                  type="button"
                  onClick={() => onToggle(task.id)}
                  aria-label={`Mark ${task.title} as done`}
                  className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 border-wine-300 transition-colors hover:border-wine-600"
                />
                <span className="min-w-0 flex-1 truncate text-sm text-wine-900">
                  {task.title}
                </span>
                <span className="flex-shrink-0 text-[10px] font-semibold uppercase tracking-[0.12em] text-wine-500">
                  {task.dueDate === today ? 'Today' : task.dueDate}
                </span>
              </li>
            ))}
            {doneToday.map((task) => (
              <li
                key={task.id}
                className="flex items-center gap-3 rounded-xl px-1.5 py-1.5 transition-colors hover:bg-white/30"
              >
                <button
                  type="button"
                  onClick={() => onToggle(task.id)}
                  aria-label={`Mark ${task.title} as not done`}
                  title="Mark as not done"
                  className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                    task.missed
                      ? 'border-dashed border-wine-400 bg-white/40 text-wine-500 hover:border-wine-600 hover:text-wine-700'
                      : 'border-wine-700 bg-wine-700 text-cream-100 hover:border-wine-900 hover:bg-wine-900'
                  }`}
                >
                  <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                    {task.missed ? (
                      <path
                        d="M3 3l6 6M9 3l-6 6"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    ) : (
                      <path
                        d="M2 6.5L4.5 9L10 3.5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}
                  </svg>
                </button>
                <span className="min-w-0 flex-1 truncate text-sm text-wine-400 line-through">
                  {task.title}
                </span>
                <span className="flex-shrink-0 text-[10px] font-semibold uppercase tracking-[0.12em] text-wine-400">
                  {task.missed ? 'Missed' : 'Done'}
                </span>
              </li>
            ))}
            {!next.length && !doneToday.length && (
              <li className="rounded-xl border border-dashed border-wine-400/30 px-3 py-6 text-center text-xs text-wine-600">
                A clear horizon.
              </li>
            )}
          </ul>
        </section>

        <section className="glass fx-stagger flex rounded-[1.75rem] p-5">
          <a
            href="#study"
            onClick={(event) => {
              event.preventDefault()
              onNavigate('study')
            }}
            aria-label="Open Study Hub"
            className="group flex w-full flex-col justify-between rounded-[1.25rem] text-left no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50"
          >
            <div className="flex w-full items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-wine-600">
                  Focus
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold leading-tight text-wine-900">
                  {todayMinutes > 0 ? `${todayMinutes} minutes` : 'No focus yet'}
                </h2>
                <p className="mt-1 text-xs text-wine-700">
                  {todayMinutes > 0 ? 'focused today' : 'nothing yet today'}
                </p>
              </div>
              <Hourglass
                progress={0.68}
                className="h-24 w-16 flex-shrink-0 opacity-90"
              />
            </div>

            <span className="mt-4 block w-full rounded-full border border-wine-600/25 bg-wine-600/10 py-2 text-center text-xs font-semibold text-wine-800 transition-colors group-hover:bg-wine-600/20">
              Focus now
            </span>
          </a>
        </section>

        <section className="glass fx-stagger rounded-[1.75rem] p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-wine-900">
              Notes
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('notes')}
              className="text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-600 transition-colors hover:text-wine-900"
            >
              {notes.length} total
            </button>
          </div>
          {featureNote ? (
            <button
              type="button"
              onClick={() => onNavigate('notes')}
              className="mt-3 block w-full rounded-2xl border border-white/60 bg-white/35 p-3 text-left transition-colors hover:bg-white/60"
            >
              {featureNote.title && (
                <p className="truncate text-xs font-semibold text-wine-900">
                  {featureNote.title}
                </p>
              )}
              <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-wine-700">
                {featureNote.body}
              </p>
            </button>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-wine-600">
              No notes yet. Write one.
            </p>
          )}
        </section>

        <section className="glass fx-stagger rounded-[1.75rem] p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-wine-900">
              Motivation
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('motivation')}
              className="text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-600 transition-colors hover:text-wine-900"
            >
              {quotes.length} quotes · {images.length} photos
            </button>
          </div>

          {images.length > 0 ? (
            <button
              type="button"
              onClick={() => onNavigate('motivation')}
              className="mt-3 flex w-full gap-2"
            >
              {images.slice(0, 3).map((image, index) => (
                <span
                  key={image.id}
                  className="relative h-20 flex-1 overflow-hidden rounded-xl border border-white/60"
                  style={{ transform: `rotate(${(index - 1) * 2}deg)` }}
                >
                  <img
                    src={image.src}
                    alt={image.caption || 'Motivation photo'}
                    className="h-full w-full object-cover"
                  />
                </span>
              ))}
            </button>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-wine-600">
              Add a photo of your people.
            </p>
          )}

          <p className="mt-3 font-serif text-sm italic leading-snug text-wine-800">
            “{quotes[0]?.text ?? 'Small steps still move the whole day.'}”
          </p>
        </section>
      </div>
    </div>
  )
}
