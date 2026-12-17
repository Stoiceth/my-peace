import { useEffect, useMemo, useRef, useState } from 'react'
import { parseDateKey, sortTasks, toDateKey, todayStr } from '../hooks/useTasks'
import { formatTime, timeToMinutes } from '../lib/time'

const HOUR_HEIGHT = 46
const DEFAULT_START = 8 * 60
const DEFAULT_END = 18 * 60
const MIN_SPAN = 4 * 60
const COLLAPSED_HEIGHT = 208
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const BLOCK_STYLES = {
  high: 'bg-wine-600/85 text-cream-50 shadow-[0_8px_16px_-10px_rgba(58,0,12,0.7)]',
  medium: 'bg-amber-400/85 text-amber-950',
  low: 'bg-wine-300/75 text-wine-950',
  none: 'border border-wine-600/20 bg-white/70 text-wine-900',
}

function weekStartOf(key) {
  const date = parseDateKey(key)
  date.setDate(date.getDate() - date.getDay())
  return toDateKey(date)
}

function shiftKey(key, days) {
  const date = parseDateKey(key)
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

function shortDate(key) {
  return parseDateKey(key).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

export default function WeekTimeline({ tasks, anchor, onSelectDate }) {
  const today = todayStr()
  const [weekShift, setWeekShift] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const contentRef = useRef(null)
  const [contentHeight, setContentHeight] = useState(0)

  useEffect(() => {
    const node = contentRef.current
    if (!node) return
    const update = () => setContentHeight(node.offsetHeight)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    setWeekShift(0)
  }, [anchor])

  const days = useMemo(() => {
    const start = shiftKey(weekStartOf(anchor || today), weekShift * 7)
    return Array.from({ length: 7 }, (_, index) => shiftKey(start, index))
  }, [anchor, today, weekShift])

  const byDay = useMemo(() => {
    const map = new Map(days.map((key) => [key, []]))
    tasks.forEach((task) => {
      if (task.dueDate && map.has(task.dueDate)) map.get(task.dueDate).push(task)
    })
    map.forEach((list, key) => map.set(key, list.sort(sortTasks)))
    return map
  }, [tasks, days])

  const weekTasks = days.flatMap((key) => byDay.get(key) ?? [])
  const timed = weekTasks.filter((task) => timeToMinutes(task.startTime) !== null)

  const range = useMemo(() => {
    if (!timed.length) return { start: DEFAULT_START, end: DEFAULT_END }
    const starts = timed.map((task) => timeToMinutes(task.startTime))
    const ends = timed.map(
      (task) =>
        timeToMinutes(task.endTime) ?? timeToMinutes(task.startTime) + 45
    )
    let start = Math.max(0, Math.floor((Math.min(...starts) - 30) / 60) * 60)
    let end = Math.min(24 * 60, Math.ceil((Math.max(...ends) + 30) / 60) * 60)
    if (end - start < MIN_SPAN) {
      const center = (start + end) / 2
      start = Math.max(
        0,
        Math.min(24 * 60 - MIN_SPAN, Math.floor((center - MIN_SPAN / 2) / 60) * 60)
      )
      end = start + MIN_SPAN
    }
    return { start, end }
  }, [timed])

  const totalHeight = ((range.end - range.start) / 60) * HOUR_HEIGHT
  const hours = []
  for (let minute = range.start; minute < range.end; minute += 60) {
    hours.push(minute)
  }

  const now = new Date()
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const showNow =
    days.includes(today) && nowMinutes >= range.start && nowMinutes <= range.end
  const nowTop = ((nowMinutes - range.start) / 60) * HOUR_HEIGHT

  const weekLabel = `${shortDate(days[0])} – ${shortDate(days[6])}`
  const openCount = weekTasks.filter((task) => !task.completed).length

  function blockStyle(task) {
    const start = timeToMinutes(task.startTime)
    const end = timeToMinutes(task.endTime)
    const top = Math.max(0, ((start - range.start) / 60) * HOUR_HEIGHT)
    const rawHeight = (((end ?? start + 45) - start) / 60) * HOUR_HEIGHT
    const height = Math.max(20, Math.min(rawHeight - 2, totalHeight - top))
    return { top: `${top}px`, height: `${height}px` }
  }

  return (
    <section
      onClick={() => setExpanded((value) => !value)}
      className="glass fx-stagger mt-5 cursor-pointer rounded-[1.75rem]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/50 px-4 py-3 sm:px-5">
        <button
          type="button"
          aria-expanded={expanded}
          className="flex min-w-0 items-center gap-2 text-left"
        >
          <h2 className="font-serif text-lg font-semibold leading-none text-wine-900">
            Week timeline
          </h2>
          <span className="rounded-full bg-wine-600/10 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-wine-700">
            {weekTasks.length}
          </span>
          <span className="text-[10px] font-medium text-wine-500">
            {openCount} open
          </span>
          <svg
            className={`h-3 w-3 flex-shrink-0 text-wine-500 transition-transform duration-300 ${
              expanded ? 'rotate-180' : ''
            }`}
            viewBox="0 0 12 12"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2.5 4.5L6 8l3.5-3.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              setWeekShift((value) => value - 1)
            }}
            aria-label="Previous week"
            className="rounded-full p-1.5 text-wine-500 transition-colors hover:bg-white/60 hover:text-wine-900"
          >
            <svg className="h-3 w-3" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M8.5 3.5L5 7l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <span className="min-w-[6.5rem] text-center text-[11px] font-semibold tabular-nums text-wine-700">
            {weekLabel}
          </span>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              setWeekShift((value) => value + 1)
            }}
            aria-label="Next week"
            className="rounded-full p-1.5 text-wine-500 transition-colors hover:bg-white/60 hover:text-wine-900"
          >
            <svg className="h-3 w-3" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M5.5 3.5L9 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          {weekShift !== 0 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                setWeekShift(0)
              }}
              className="ml-1 rounded-full border border-white/60 bg-white/40 px-2.5 py-1 text-[10px] font-medium text-wine-600 transition-colors hover:bg-white/70 hover:text-wine-900"
            >
              This week
            </button>
          )}
        </div>
      </div>

      <div
        className="relative overflow-x-auto overflow-y-hidden px-3 pb-3 pt-2 transition-[max-height] duration-500 ease-[cubic-bezier(0.22,0.9,0.3,1)]"
        style={{
          maxHeight: expanded
            ? contentHeight
              ? contentHeight + 20
              : 544
            : COLLAPSED_HEIGHT,
        }}
      >
        <div ref={contentRef} className="min-w-[560px] sm:min-w-0">
            <div className="flex">
              <div className="w-9 flex-shrink-0" />
              <div className="grid flex-1 grid-cols-7 gap-1">
                {days.map((key) => {
                  const date = parseDateKey(key)
                  const isToday = key === today
                  const untimed = (byDay.get(key) ?? []).filter(
                    (task) => timeToMinutes(task.startTime) === null
                  )
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation()
                        onSelectDate?.(key)
                      }}
                      className={`rounded-lg py-1 text-center transition-colors ${
                        isToday ? 'bg-wine-600/15' : 'hover:bg-white/50'
                      }`}
                    >
                      <span className="block text-[9px] font-semibold uppercase tracking-[0.12em] text-wine-500">
                        {WEEKDAYS[date.getDay()]}
                      </span>
                      <span
                        className={`mt-0.5 block text-[11px] font-semibold tabular-nums ${
                          isToday ? 'text-wine-900' : 'text-wine-700'
                        }`}
                      >
                        {date.getDate()}
                      </span>
                      {untimed.length > 0 && (
                        <span className="mt-0.5 flex flex-wrap items-center justify-center gap-0.5">
                          {untimed.slice(0, 2).map((task) => (
                            <span
                              key={task.id}
                              title={task.title}
                              className={`h-1.5 w-1.5 rounded-full ${
                                task.completed ? 'bg-wine-200' : 'bg-wine-500/70'
                              }`}
                            />
                          ))}
                          {untimed.length > 2 && (
                            <span className="text-[8px] font-semibold text-wine-500">
                              +{untimed.length - 2}
                            </span>
                          )}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-1 flex">
              <div className="relative w-9 flex-shrink-0" style={{ height: totalHeight }}>
                {hours.map((minute) => (
                  <span
                    key={minute}
                    className="absolute right-1.5 -translate-y-1/2 text-[9px] font-medium tabular-nums text-wine-500"
                    style={{ top: `${((minute - range.start) / 60) * HOUR_HEIGHT}px` }}
                  >
                    {formatTime(
                      `${String(Math.floor(minute / 60)).padStart(2, '0')}:00`
                    )}
                  </span>
                ))}
              </div>

              <div className="grid flex-1 grid-cols-7 gap-1">
                {days.map((key) => {
                  const dayTasks = (byDay.get(key) ?? []).filter(
                    (task) => timeToMinutes(task.startTime) !== null
                  )
                  const isToday = key === today
                  return (
                    <div
                      key={key}
                      className={`relative rounded-lg ${
                        isToday ? 'bg-wine-600/[0.07]' : 'bg-white/20'
                      }`}
                      style={{
                        height: totalHeight,
                        backgroundImage:
                          'repeating-linear-gradient(to bottom, rgba(117,22,46,0.08) 0, rgba(117,22,46,0.08) 1px, transparent 1px, transparent ' +
                          HOUR_HEIGHT +
                          'px)',
                      }}
                    >
                      {isToday && showNow && (
                        <span
                          className="absolute inset-x-0 z-10 h-px bg-wine-600/70"
                          style={{ top: nowTop }}
                        >
                          <span className="absolute -left-0.5 -top-[2px] h-[5px] w-[5px] rounded-full bg-wine-600" />
                        </span>
                      )}
                      {dayTasks.map((task) => (
                        <span
                          key={task.id}
                          role="button"
                          tabIndex={0}
                          title={`${task.title}${
                            task.startTime ? ` · ${formatTime(task.startTime)}` : ''
                          }`}
                          onClick={(event) => {
                            event.stopPropagation()
                            onSelectDate?.(key)
                          }}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault()
                              event.stopPropagation()
                              onSelectDate?.(key)
                            }
                          }}
                          style={blockStyle(task)}
                          className={`absolute inset-x-0.5 z-20 cursor-pointer overflow-hidden rounded-md px-1 py-0.5 text-[8px] font-semibold leading-tight transition-transform hover:z-30 hover:scale-[1.03] sm:text-[9px] ${
                            task.completed
                              ? 'bg-wine-600/10 text-wine-400 line-through'
                              : BLOCK_STYLES[task.priority] ?? BLOCK_STYLES.none
                          }`}
                        >
                          <span className="block truncate opacity-80 tabular-nums">
                            {formatTime(task.startTime)}
                          </span>
                          <span className="block truncate">{task.title}</span>
                        </span>
                      ))}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {!expanded && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-14 items-end justify-center bg-gradient-to-t from-[#f3e6d3] via-[#f3e6d3]/70 to-transparent pb-1.5">
              <span className="rounded-full bg-wine-600/10 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-wine-600">
                Tap to expand
              </span>
            </div>
          )}
        </div>
    </section>
  )
}
