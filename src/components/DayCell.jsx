import { isOverdue, sortTasks } from '../hooks/useTasks'
import { formatTime } from '../lib/time'

const CHIP_STYLES = {
  high: 'bg-wine-600/15 text-wine-800',
  medium: 'bg-amber-500/15 text-amber-900',
  low: 'bg-wine-300/25 text-wine-700',
  none: 'bg-white/45 text-wine-600',
}

const DOT_STYLES = {
  high: 'bg-wine-600',
  medium: 'bg-amber-500',
  low: 'bg-wine-400',
  none: 'bg-wine-300',
}

function chipClass(task) {
  if (task.completed) return 'bg-white/25 text-wine-400 line-through'
  if (isOverdue(task)) return 'bg-red-500/15 text-red-800'
  return CHIP_STYLES[task.priority] ?? CHIP_STYLES.none
}

function dotClass(task) {
  if (task.completed) return 'bg-wine-200'
  if (isOverdue(task)) return 'bg-red-500'
  return DOT_STYLES[task.priority] ?? DOT_STYLES.none
}

export default function DayCell({ cell, tasks, isToday, isSelected, onSelect }) {
  const sorted = [...tasks].sort(sortTasks)
  const preview = sorted.slice(0, 3)
  const extra = sorted.length - preview.length
  const dateLabel = cell.date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <button
      type="button"
      onClick={() => onSelect(cell.key)}
      aria-label={`${dateLabel}${
        tasks.length ? `, ${tasks.length} task${tasks.length === 1 ? '' : 's'}` : ''
      }`}
      aria-pressed={isSelected}
      className={`group relative flex min-h-[4.25rem] min-w-0 flex-col overflow-hidden rounded-lg p-1 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-20px_rgba(58,0,12,0.55)] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-wine-600/60 sm:min-h-[6.5rem] sm:rounded-xl sm:p-1.5 lg:min-h-[7.5rem] lg:p-2 ${
        isSelected
          ? 'bg-wine-600/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] ring-2 ring-inset ring-wine-600/50'
          : cell.inMonth
            ? 'bg-white/35 hover:bg-white/65'
            : 'bg-white/10 hover:bg-white/25'
      }`}
    >
      <div className="flex items-center justify-between gap-1">
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold transition-colors sm:h-6 sm:w-6 sm:text-xs lg:h-7 lg:w-7 lg:text-sm ${
            isToday
              ? 'bg-wine-700 text-cream-100 shadow-[0_4px_10px_-2px_rgba(58,0,12,0.5)]'
              : cell.inMonth
                ? 'text-wine-800'
                : 'text-wine-400/60'
          }`}
        >
          {cell.date.getDate()}
        </span>
        {tasks.length > 0 && (
          <span className="hidden pr-0.5 text-[10px] font-medium text-wine-600/80 sm:inline lg:text-[11px]">
            {tasks.length}
          </span>
        )}
      </div>

      <div className="mt-1 flex min-w-0 flex-1 flex-col gap-0.5">
        {preview.map((task) => (
          <span
            key={task.id}
            title={task.notes ? `${task.title} — ${task.notes}` : task.title}
            className={`hidden truncate rounded px-1 py-px text-[9px] font-medium leading-tight md:block lg:px-1.5 lg:py-0.5 lg:text-[10px] xl:text-[11px] ${chipClass(task)}`}
          >
            {task.startTime && (
              <span className="mr-1 font-semibold tabular-nums opacity-70">
                {formatTime(task.startTime)}
              </span>
            )}
            {task.title}
          </span>
        ))}

        {/* Dots on small screens where task titles don't fit */}
        <div className="mt-auto flex items-center gap-0.5 md:hidden">
          {sorted.slice(0, 3).map((task) => (
            <span
              key={task.id}
              className={`h-1.5 w-1.5 rounded-full ${dotClass(task)}`}
            />
          ))}
          {extra > 0 && (
            <span className="text-[9px] font-medium text-wine-600/80">
              +{extra}
            </span>
          )}
        </div>

        {extra > 0 && (
          <span className="hidden text-[9px] font-medium text-wine-600/80 md:block lg:text-[10px]">
            +{extra} more
          </span>
        )}
      </div>
    </button>
  )
}
