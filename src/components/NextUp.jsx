import { useEffect, useMemo, useState } from 'react'
import { parseDateKey, todayStr, toDateKey } from '../hooks/useTasks'
import { formatTimeRange, timeToMinutes } from '../lib/time'

function momentOf(task, minutes) {
  const date = parseDateKey(task.dueDate)
  date.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0)
  return date.getTime()
}

function dayLabel(key, today) {
  if (key === today) return 'Today'
  const tomorrow = parseDateKey(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  if (key === toDateKey(tomorrow)) return 'Tomorrow'
  return parseDateKey(key).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

function Unit({ value, label }) {
  return (
    <span className="flex items-baseline gap-0.5">
      <span className="font-serif text-2xl font-semibold leading-none tabular-nums">
        {String(value).padStart(2, '0')}
      </span>
      <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-wine-500">
        {label}
      </span>
    </span>
  )
}

export default function NextUp({ tasks }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const today = todayStr()

  const next = useMemo(() => {
    let ongoing = null
    let upcoming = null
    tasks.forEach((task) => {
      if (task.completed || !task.dueDate) return
      const startMinutes = timeToMinutes(task.startTime)
      if (startMinutes === null) return
      const start = momentOf(task, startMinutes)
      const endMinutes = timeToMinutes(task.endTime)
      const end = endMinutes !== null ? momentOf(task, endMinutes) : null
      if (end !== null && start <= now && now < end) {
        if (!ongoing || end < ongoing.at) ongoing = { task, at: end, mode: 'ends' }
      } else if (start > now) {
        if (!upcoming || start < upcoming.at)
          upcoming = { task, at: start, mode: 'starts' }
      }
    })
    return ongoing ?? upcoming
  }, [tasks, now])

  if (!next) return null

  const total = Math.max(0, Math.floor((next.at - now) / 1000))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60

  return (
    <div className="glass fx-stagger mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[1.4rem] px-4 py-3 sm:px-5">
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.24em] text-wine-600">
          <span className="h-1.5 w-1.5 rounded-full bg-wine-600 shadow-[0_0_0_3px_rgba(117,22,46,0.12)]" />
          {next.mode === 'ends' ? 'Happening now' : 'Next up'}
        </p>
        <p className="mt-1 truncate font-serif text-lg font-semibold leading-tight text-wine-900">
          {next.task.title}
        </p>
        <p className="text-[11px] font-medium text-wine-600">
          {dayLabel(next.task.dueDate, today)}
          {next.task.startTime &&
            ` · ${formatTimeRange(next.task.startTime, next.task.endTime)}`}
        </p>
      </div>

      <div className="fx-stagger flex flex-shrink-0 items-baseline gap-1.5 text-wine-900">
        <Unit value={hours} label="h" />
        <span className="text-wine-400">:</span>
        <Unit value={minutes} label="m" />
        <span className="text-wine-400">:</span>
        <Unit value={seconds} label="s" />
        <span className="ml-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-wine-500">
          {next.mode === 'ends' ? 'left' : 'until'}
        </span>
      </div>
    </div>
  )
}
