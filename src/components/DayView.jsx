import { Fragment, useEffect, useState } from 'react'
import { parseDateKey, sortTasks } from '../hooks/useTasks'
import { formatHour, formatTimeRange, minutesToTime, timeToMinutes } from '../lib/time'
import TaskForm from './TaskForm'
import TaskItem from './TaskItem'

export default function DayView({
  dateKey,
  tasks,
  onClose,
  onToggle,
  onMiss,
  onDelete,
  onUpdate,
  onAdd,
}) {
  const [closing, setClosing] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    setClosing(false)
    setEditingId(null)
    setAdding(false)
  }, [dateKey])

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') requestClose()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [])

  function requestClose() {
    setClosing(true)
    setTimeout(onClose, 190)
  }

  if (!dateKey) return null

  const date = parseDateKey(dateKey)
  const dayTasks = tasks
    .filter((task) => task.dueDate === dateKey)
    .sort(sortTasks)
  const openCount = dayTasks.filter((task) => !task.completed).length
  const editingTask = dayTasks.find((task) => task.id === editingId) ?? null
  const timedTasks = dayTasks.filter(
    (task) => !task.completed && timeToMinutes(task.startTime) !== null
  )
  const earliest = timedTasks.length
    ? Math.min(...timedTasks.map((task) => timeToMinutes(task.startTime)))
    : null
  const latest = timedTasks.length
    ? Math.max(
        ...timedTasks.map(
          (task) => timeToMinutes(task.endTime) ?? timeToMinutes(task.startTime)
        )
      )
    : null

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Agenda for ${date.toDateString()}`}
    >
      <button
        type="button"
        aria-label="Close day view"
        onClick={requestClose}
        className={`absolute inset-0 bg-wine-950/55 backdrop-blur-md ${
          closing ? 'animate-fade-out' : 'animate-fade-in'
        }`}
      />

      <div
        className={`glass relative flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-[2rem] ${
          closing ? 'animate-day-zoom-out' : 'animate-day-zoom'
        }`}
      >
        <header className="flex items-start justify-between gap-3 border-b border-white/50 px-5 pb-4 pt-5">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-wine-600">
              {date.toLocaleDateString(undefined, { weekday: 'long' })}
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold leading-none text-wine-900">
              {date.toLocaleDateString(undefined, {
                month: 'long',
                day: 'numeric',
              })}
            </h2>
            <p className="mt-2 text-xs text-wine-700">
              {dayTasks.length
                ? `${dayTasks.length} task${dayTasks.length === 1 ? '' : 's'} · ${openCount} open`
                : 'Nothing scheduled yet'}
              {earliest !== null &&
                ` · ${formatTimeRange(minutesToTime(earliest), minutesToTime(latest))}`}
            </p>
          </div>

          <button
            type="button"
            onClick={requestClose}
            aria-label="Close"
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-white/70 bg-white/40 text-wine-700 transition-colors hover:bg-white/70"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 14 14" fill="none">
              <path
                d="M3 3l8 8M11 3l-8 8"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

        <div className="scroll-wine flex-1 overflow-y-auto p-4">
          {editingTask ? (
            <TaskForm
              key={editingTask.id}
              initial={editingTask}
              onSave={(data) => {
                onUpdate(editingTask.id, data)
                setEditingId(null)
              }}
              onCancel={() => setEditingId(null)}
            />
          ) : adding ? (
            <TaskForm
              key="day-add"
              onAdd={(data) => {
                onAdd({ ...data, dueDate: data.dueDate || dateKey })
                setAdding(false)
              }}
              defaultDueDate={dateKey}
              onCancel={() => setAdding(false)}
            />
          ) : (
            <>
              <ul className="space-y-2.5">
                {dayTasks.map((task, index) => {
                  const previous = dayTasks[index - 1]
                  const minutes = timeToMinutes(task.startTime)
                  const hour = minutes === null ? null : Math.floor(minutes / 60) * 60
                  const previousMinutes = previous
                    ? timeToMinutes(previous.startTime)
                    : null
                  const previousHour =
                    previousMinutes === null
                      ? null
                      : Math.floor(previousMinutes / 60) * 60
                  const isDone = Boolean(task.completed)
                  const wasDone = Boolean(previous?.completed)
                  const showHour =
                    !isDone && hour !== null && hour !== previousHour
                  const showAnytime =
                    !isDone &&
                    hour === null &&
                    !wasDone &&
                    (index === 0 || previousMinutes !== null)
                  const showDone = isDone && !wasDone

                  return (
                    <Fragment key={task.id}>
                      {(showHour || showAnytime || showDone) && (
                        <li className="flex items-center gap-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-wine-500">
                          <span className="tabular-nums">
                            {showDone
                              ? 'Done'
                              : showHour
                                ? formatHour(hour)
                                : 'Anytime'}
                          </span>
                          <span className="h-px flex-1 bg-wine-500/15" />
                        </li>
                      )}
                      <TaskItem
                        task={task}
                        onToggle={onToggle}
                        onMiss={onMiss}
                        onDelete={onDelete}
                        onEdit={(taskItem) => setEditingId(taskItem.id)}
                      />
                    </Fragment>
                  )
                })}
                {!dayTasks.length && (
                  <li className="rounded-2xl border border-dashed border-wine-400/30 bg-white/20 px-4 py-12 text-center text-sm text-wine-600">
                    A clear page. Add the first thing for this day.
                  </li>
                )}
              </ul>

              <button
                type="button"
                onClick={() => setAdding(true)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-wine-500/30 bg-white/25 py-3 text-sm font-medium text-wine-700 transition-colors hover:bg-white/50"
              >
                <span className="text-base leading-none">+</span>
                Add a task or note
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
