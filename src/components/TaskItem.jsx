import { isOverdue, parseDateKey, todayStr, toDateKey } from '../hooks/useTasks'
import { formatTimeRange } from '../lib/time'

const PRIORITY_STYLES = {
  high: 'bg-wine-100/70 text-wine-800 border-wine-300/60',
  medium: 'bg-amber-100/60 text-amber-900 border-amber-300/60',
  low: 'bg-white/50 text-wine-600 border-wine-200/60',
  none: '',
}

const PRIORITY_DOTS = {
  high: 'bg-wine-700',
  medium: 'bg-amber-500',
  low: 'bg-wine-400',
  none: 'bg-wine-300',
}

function formatDue(dueDate) {
  const today = todayStr()
  if (dueDate === today) return 'Today'

  const tomorrow = parseDateKey(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  if (dueDate === toDateKey(tomorrow)) return 'Tomorrow'

  const date = parseDateKey(dueDate)
  const sameYear = date.getFullYear() === new Date().getFullYear()
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  })
}

export default function TaskItem({ task, onToggle, onMiss, onDelete, onEdit, onArchive }) {
  const overdue = isOverdue(task)
  const isToday = task.dueDate === todayStr()
  const missed = Boolean(task.missed)

  return (
    <li
      className={`group flex items-start gap-3 rounded-2xl border p-3.5 backdrop-blur-md transition-all ${
        overdue
          ? 'border-red-300/50 bg-red-100/40 hover:bg-red-100/60'
          : task.completed
            ? 'border-white/40 bg-white/20'
            : 'border-white/60 bg-white/40 hover:border-white/80 hover:bg-white/60 hover:shadow-[0_14px_32px_-20px_rgba(58,0,12,0.45)]'
      }`}
    >
      <button
        type="button"
        onClick={() => onToggle(task.id)}
        aria-label={
          missed ? 'Mark as not missed' : task.completed ? 'Mark as not done' : 'Mark as done'
        }
        className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
          missed
            ? 'border-dashed border-wine-400 bg-white/40 text-wine-500 hover:border-wine-600 hover:text-wine-700'
            : task.completed
              ? 'border-wine-700 bg-wine-700 text-cream-100'
              : overdue
                ? 'border-red-300 hover:border-red-500'
                : 'border-wine-300 hover:border-wine-600'
        }`}
      >
        {missed ? (
          <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
            <path
              d="M3 3l6 6M9 3l-6 6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          task.completed && (
            <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
              <path
                d="M2 6.5L4.5 9L10 3.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )
        )}
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={`text-sm font-medium break-words ${
            task.completed ? 'text-wine-400 line-through' : 'text-wine-900'
          }`}
        >
          {task.title}
        </p>

        {task.notes && (
          <p className="mt-0.5 text-xs break-words text-wine-700">
            {task.notes}
          </p>
        )}

        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
          {task.startTime && (
            <span className="inline-flex items-center gap-1 rounded-md border border-wine-300/40 bg-wine-50/70 px-1.5 py-0.5 font-medium tabular-nums text-wine-800">
              <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                <path
                  d="M6 3v3.5L8.5 8M6 11A5 5 0 106 1a5 5 0 000 10z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
              {formatTimeRange(task.startTime, task.endTime)}
            </span>
          )}

          {task.dueDate && (
            <span
              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-medium ${
                overdue
                  ? 'border-red-300/60 bg-red-100/70 text-red-800'
                  : isToday
                    ? 'border-wine-300/60 bg-wine-100/70 text-wine-800'
                    : 'border-white/70 bg-white/50 text-wine-700'
              }`}
            >
              {overdue && (
                <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                  <path
                    d="M6 3v3.5L8.5 8M6 11A5 5 0 106 1a5 5 0 000 10z"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </svg>
              )}
              {overdue ? 'Overdue' : formatDue(task.dueDate)}
            </span>
          )}

          {overdue && onMiss && (
            <button
              type="button"
              onClick={() => onMiss(task.id)}
              title="Mark as missed"
              className="inline-flex items-center gap-1 rounded-md border border-dashed border-wine-300/80 bg-white/40 px-1.5 py-0.5 font-medium text-wine-600 transition-colors hover:bg-white/70 hover:text-wine-900"
            >
              <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                <path
                  d="M3 3l6 6M9 3l-6 6"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
              Miss
            </button>
          )}

          {missed && (
            <button
              type="button"
              onClick={() => onToggle(task.id)}
              title="Mark as not missed"
              className="inline-flex items-center gap-1 rounded-md border border-wine-300/50 bg-wine-100/60 px-1.5 py-0.5 font-medium text-wine-600 transition-colors hover:bg-wine-100"
            >
              <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                <path
                  d="M3 3l6 6M9 3l-6 6"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
              Missed
            </button>
          )}

          {task.priority !== 'none' && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 font-medium ${PRIORITY_STYLES[task.priority]}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOTS[task.priority]}`}
              />
              {task.priority[0].toUpperCase() + task.priority.slice(1)}
            </span>
          )}

          {task.recurrence !== 'none' && (
            <span className="inline-flex items-center gap-1 rounded-md border border-white/70 bg-white/45 px-1.5 py-0.5 font-medium text-wine-700">
              <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                <path
                  d="M1.5 6a4.5 4.5 0 017.8-3.1M10.5 6a4.5 4.5 0 01-7.8 3.1M9 1v2.5H6.5M3 11V8.5h2.5"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {task.recurrence[0].toUpperCase() + task.recurrence.slice(1)}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-shrink-0 items-center gap-1 opacity-100 transition-opacity focus-within:opacity-100 md:opacity-0 md:group-hover:opacity-100">
        <button
          type="button"
          onClick={() => onArchive?.(task.id)}
          aria-label="Archive task"
          title="Archive task"
          className="rounded-full p-1.5 text-wine-400 transition-colors hover:bg-white/70 hover:text-wine-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50"
        >
          <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
            <path
              d="M1.5 4.5h13v2h-13v-2zM2.5 6.5v6a1 1 0 001 1h9a1 1 0 001-1v-6"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path
              d="M6 9h4"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label="Edit task"
          className="rounded-full p-1.5 text-wine-400 transition-colors hover:bg-white/70 hover:text-wine-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50"
        >
          <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
            <path
              d="M11.3 1.7a1.5 1.5 0 012.1 2.1L4.5 12.7 1 14l1.3-3.5 9-8.8z"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          aria-label="Delete task"
          className="rounded-full p-1.5 text-wine-400 transition-colors hover:bg-red-100/70 hover:text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500/50"
        >
          <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
            <path
              d="M2 4h12M5.5 4V2.5h5V4M4 4l.7 9.5a1 1 0 001 .9h4.6a1 1 0 001-.9L12 4M6.5 7v4.5M9.5 7v4.5"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </li>
  )
}
