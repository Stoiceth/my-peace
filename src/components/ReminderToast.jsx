import { useEffect } from 'react'
import { taskTimeLabel } from '../lib/time'

export default function ReminderToast({
  reminder,
  onDismiss,
  onOpenAgenda,
}) {
  useEffect(() => {
    if (!reminder) return undefined
    function onKey(event) {
      if (event.key === 'Escape') onDismiss()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [reminder, onDismiss])

  if (!reminder) return null
  const groups = reminder.groups || []
  if (!groups.length) return null

  const heading =
    groups.length === 1
      ? groups[0].kind === 'due'
        ? 'Due today'
        : 'Due tomorrow'
      : 'Coming up'

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[90] flex justify-center px-3 md:bottom-6">
      <div
        data-reminder-toast="true"
        role="alertdialog"
        aria-labelledby="reminder-toast-title"
        aria-describedby="reminder-toast-desc"
        className="glass pointer-events-auto w-full max-w-md rounded-[1.75rem] border-wine-400/60 p-4 animate-fade-in sm:p-5"
      >
        <div className="flex items-start gap-3">
          <span className="relative flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-wine-600 to-wine-800 text-cream-100 shadow-[0_12px_24px_-12px_rgba(58,0,12,0.9)]">
            <svg
              className="relative h-5 w-5"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M10 2.8a4.4 4.4 0 0 0-4.4 4.4v3.1L4.1 13h11.8l-1.5-2.7V7.2A4.4 4.4 0 0 0 10 2.8Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M8.1 15.3a2.1 2.1 0 0 0 3.8 0"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-wine-500">
              Agenda reminder
            </p>
            <h2
              id="reminder-toast-title"
              className="mt-0.5 font-serif text-2xl font-semibold leading-none text-wine-900"
            >
              {heading}
            </h2>

            <div id="reminder-toast-desc" className="mt-2.5 space-y-2.5">
              {groups.map((group) => (
                <div key={group.kind}>
                  {groups.length > 1 && (
                    <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-wine-500">
                      {group.kind === 'due' ? 'Due today' : 'Due tomorrow'}
                    </p>
                  )}
                  <ul className="mt-1 space-y-1">
                    {group.tasks.slice(0, 3).map((task) => (
                      <li
                        key={task.id}
                        className="flex items-baseline justify-between gap-3 text-xs"
                      >
                        <span className="min-w-0 truncate font-medium text-wine-900">
                          {task.title}
                        </span>
                        {task.startTime && (
                          <span className="flex-shrink-0 text-[10px] text-wine-600">
                            {taskTimeLabel(task)}
                          </span>
                        )}
                      </li>
                    ))}
                    {group.tasks.length > 3 && (
                      <li className="text-[10px] text-wine-600">
                        + {group.tasks.length - 3} more
                      </li>
                    )}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenAgenda}
                className="btn-wine px-4 py-2 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50 focus-visible:ring-offset-2"
              >
                Open agenda
              </button>
              <button
                type="button"
                onClick={onDismiss}
                className="rounded-full border border-white/70 bg-white/50 px-4 py-2 text-sm font-medium text-wine-800 transition-colors hover:bg-white/75"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
