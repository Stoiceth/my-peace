import { useMemo } from 'react'
import { todayStr, toDateKey } from '../hooks/useTasks'
import DayCell from './DayCell'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function buildGrid(year, month) {
  const firstOfMonth = new Date(year, month, 1)
  const startOffset = firstOfMonth.getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []

  // Days from the previous month
  for (let i = startOffset; i > 0; i--) {
    const date = new Date(year, month, 1 - i)
    cells.push({ key: toDateKey(date), date, inMonth: false })
  }

  // Days of the current month
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day)
    cells.push({ key: toDateKey(date), date, inMonth: true })
  }

  // Fill the final week with days from the next month
  let nextDay = 1
  while (cells.length % 7 !== 0) {
    const date = new Date(year, month + 1, nextDay++)
    cells.push({ key: toDateKey(date), date, inMonth: false })
  }

  return cells
}

function NavButton({ onClick, label, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="glass-soft flex h-8 w-8 items-center justify-center rounded-full text-wine-700 transition-colors hover:bg-white/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50 sm:h-9 sm:w-9"
    >
      {children}
    </button>
  )
}

export default function Calendar({
  year,
  month,
  tasks,
  selectedDate,
  onSelect,
  onPrevMonth,
  onNextMonth,
  onToday,
}) {
  const cells = useMemo(() => buildGrid(year, month), [year, month])
  const today = todayStr()

  const tasksByDate = useMemo(() => {
    const map = new Map()
    for (const task of tasks) {
      if (!task.dueDate) continue
      const list = map.get(task.dueDate)
      if (list) list.push(task)
      else map.set(task.dueDate, [task])
    }
    return map
  }, [tasks])

  const label = new Date(year, month, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  })

  return (
    <section className="glass fx-stagger rounded-[1.75rem] shadow-[0_45px_100px_-55px_rgba(58,0,12,0.75)]">
      <div className="flex items-center justify-between gap-2 border-b border-white/50 px-3 py-3 sm:gap-3 sm:px-5 sm:py-4 lg:py-5">
        <div className="flex items-center gap-2">
          <NavButton onClick={onPrevMonth} label="Previous month">
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
              <path
                d="M10 3.5L5.5 8L10 12.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </NavButton>
          <NavButton onClick={onNextMonth} label="Next month">
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
              <path
                d="M6 3.5L10.5 8L6 12.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </NavButton>
        </div>

        <h2 className="whitespace-nowrap font-serif text-[15px] font-semibold tracking-tight text-wine-900 sm:text-xl lg:text-2xl">
          {label}
        </h2>

        <button
          type="button"
          onClick={onToday}
          className="glass-soft rounded-full px-2.5 py-1.5 text-xs font-medium text-wine-700 transition-colors hover:bg-white/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50 sm:px-3 lg:px-4 lg:py-2"
        >
          Today
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 px-2 pb-1 pt-3 sm:gap-1.5 sm:px-3 sm:pt-4">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-wine-600 lg:text-[11px]"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="fx-stagger grid grid-cols-7 gap-1 p-2 pt-1 sm:gap-1.5 sm:p-3 sm:pt-2">
        {cells.map((cell) => (
          <DayCell
            key={cell.key}
            cell={cell}
            tasks={tasksByDate.get(cell.key) ?? []}
            isToday={cell.key === today}
            isSelected={cell.key === selectedDate}
            onSelect={onSelect}
          />
        ))}
      </div>
    </section>
  )
}
