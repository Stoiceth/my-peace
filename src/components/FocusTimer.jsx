import { useEffect, useMemo, useRef, useState } from 'react'
import { todayStr } from '../hooks/useTasks'
import { isSameDay } from '../hooks/useFocusSessions'
import Hourglass from './Hourglass'

const PRESETS = [5, 15, 25, 45, 60]

function formatClock(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const pad = (value) => String(value).padStart(2, '0')
  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`
}

export default function FocusTimer({ tasks, toggleTask, sessions, addSession }) {
  const [duration, setDuration] = useState(25 * 60)
  const [remaining, setRemaining] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [finished, setFinished] = useState(false)
  const [selectedTask, setSelectedTask] = useState('')
  const [custom, setCustom] = useState('')
  const [error, setError] = useState('')

  const endRef = useRef(0)
  const completedRef = useRef(false)
  const today = todayStr()

  const openTasks = useMemo(
    () => tasks.filter((task) => !task.completed),
    [tasks]
  )

  const activeTask = tasks.find((task) => task.id === selectedTask) ?? null
  const progress = duration > 0 ? remaining / duration : 0

  const todaySessions = sessions.filter((session) =>
    isSameDay(session.endedAt, today)
  )
  const todayMinutes = Math.round(
    todaySessions.reduce((sum, session) => sum + session.minutes, 0)
  )

  useEffect(() => {
    if (!running) return

    function tick() {
      const left = Math.max(0, Math.ceil((endRef.current - Date.now()) / 1000))
      setRemaining(left)
      if (left <= 0 && !completedRef.current) {
        completedRef.current = true
        setRunning(false)
        setFinished(true)
        addSession({
          minutes: duration / 60,
          taskId: selectedTask || null,
          taskTitle: activeTask?.title ?? '',
        })
      }
    }

    tick()
    const interval = setInterval(tick, 250)
    return () => clearInterval(interval)
  }, [running, duration, selectedTask, activeTask, addSession])

  function applyMinutes(minutes) {
    if (running) return
    const seconds = Math.max(1, Math.min(180, Math.round(minutes))) * 60
    setDuration(seconds)
    setRemaining(seconds)
    setFinished(false)
    setError('')
    completedRef.current = false
  }

  function start() {
    const seconds = remaining <= 0 ? duration : remaining
    if (seconds <= 0) return
    setRemaining(seconds)
    endRef.current = Date.now() + seconds * 1000
    completedRef.current = false
    setFinished(false)
    setRunning(true)
  }

  function pause() {
    const left = Math.max(0, Math.ceil((endRef.current - Date.now()) / 1000))
    setRemaining(left)
    setRunning(false)
  }

  function reset() {
    setRunning(false)
    setRemaining(duration)
    setFinished(false)
    completedRef.current = false
  }

  function submitCustom(event) {
    event.preventDefault()
    const value = Number(custom)
    if (!Number.isFinite(value) || value < 1 || value > 180) {
      setError('Choose between 1 and 180 minutes.')
      return
    }
    applyMinutes(value)
    setCustom('')
  }

  return (
    <div>
      <header className="mb-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.4em] text-cream-200/70">
          Focus
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold leading-none tracking-tight text-cream-100 sm:text-5xl">
          A little time, held gently
        </h1>
        <p className="mt-3 max-w-xl text-sm text-cream-200/80">
          Pick a task, turn the hourglass, and give one thing your full attention.
          Every finished session is added to your day.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[1.05fr_1fr]">
        <section className="glass rounded-[1.75rem] p-5 sm:p-7">
          <div className="flex flex-col items-center">
            <div className="relative">
              <div
                aria-hidden="true"
                className={`absolute inset-x-6 bottom-2 h-10 rounded-full blur-2xl ${
                  finished
                    ? 'bg-amber-300/40'
                    : running
                      ? 'bg-cream-300/30'
                      : 'bg-wine-900/30'
                }`}
              />
              <Hourglass
                progress={finished ? 0 : progress}
                running={running}
                className="relative h-[260px] w-[190px] drop-shadow-[0_24px_36px_rgba(58,0,12,0.35)] sm:h-[300px] sm:w-[220px]"
              />
            </div>

            <p
              className={`mt-4 font-serif text-5xl font-semibold tabular-nums tracking-tight sm:text-6xl ${
                finished ? 'text-wine-800' : 'text-wine-900'
              }`}
              aria-live="polite"
            >
              {formatClock(remaining)}
            </p>

            <p className="mt-2 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-wine-600">
              {finished
                ? 'Time is up — pause and breathe'
                : running
                  ? `Focusing${activeTask ? ` on “${activeTask.title}”` : ''}`
                  : activeTask
                    ? `Ready for “${activeTask.title}”`
                    : 'Ready when you are'}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={running ? pause : start}
                className="btn-wine px-6 py-2.5 text-sm font-semibold"
              >
                {running ? 'Pause' : remaining === 0 ? 'Again' : 'Start'}
              </button>
              <button
                type="button"
                onClick={reset}
                className="rounded-full border border-white/60 bg-white/40 px-4 py-2.5 text-sm font-medium text-wine-700 transition-colors hover:bg-white/65"
              >
                Reset
              </button>
              {finished && activeTask && (
                <button
                  type="button"
                  onClick={() => {
                    toggleTask(activeTask.id)
                    setSelectedTask('')
                  }}
                  className="rounded-full border border-wine-600/30 bg-wine-600/10 px-4 py-2.5 text-sm font-semibold text-wine-800 transition-colors hover:bg-wine-600/20"
                >
                  Mark done
                </button>
              )}
            </div>
          </div>
        </section>

        <div className="space-y-6">
          <section className="glass rounded-[1.75rem] p-5">
            <h2 className="font-serif text-xl font-semibold leading-none text-wine-900">
              Set your session
            </h2>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {PRESETS.map((minutes) => {
                const active = duration === minutes * 60
                return (
                  <button
                    key={minutes}
                    type="button"
                    onClick={() => applyMinutes(minutes)}
                    disabled={running}
                    aria-pressed={active}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all disabled:opacity-40 ${
                      active
                        ? 'bg-gradient-to-b from-wine-600 to-wine-800 text-cream-100 shadow-[0_8px_18px_-10px_rgba(58,0,12,0.8)]'
                        : 'border border-white/60 bg-white/35 text-wine-700 hover:bg-white/60'
                    }`}
                  >
                    {minutes}m
                  </button>
                )
              })}
            </div>

            <form onSubmit={submitCustom} className="mt-3 flex gap-2">
              <input
                type="number"
                min="1"
                max="180"
                value={custom}
                onChange={(event) => setCustom(event.target.value)}
                placeholder="Custom minutes"
                aria-label="Custom focus minutes"
                disabled={running}
                className="field min-w-0 flex-1 py-2 text-sm disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={running}
                className="rounded-full border border-wine-600/25 bg-wine-600/10 px-4 py-2 text-xs font-semibold text-wine-800 transition-colors hover:bg-wine-600/20 disabled:opacity-40"
              >
                Set
              </button>
            </form>
            {error && (
              <p role="alert" className="mt-2 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <label className="mt-4 flex flex-col gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-700">
              Task to focus on
              <select
                value={selectedTask}
                onChange={(event) => setSelectedTask(event.target.value)}
                className="field font-sans text-sm tracking-normal"
              >
                <option value="">No task — just focus</option>
                {openTasks.map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.title}
                  </option>
                ))}
              </select>
            </label>
          </section>

          <section className="glass rounded-[1.75rem] p-5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl font-semibold leading-none text-wine-900">
                  Today
                </h2>
                <p className="mt-1 text-xs text-wine-700">
                  {todaySessions.length} session
                  {todaySessions.length === 1 ? '' : 's'} · {todayMinutes} minute
                  {todayMinutes === 1 ? '' : 's'} of focus
                </p>
              </div>
              <span className="rounded-full border border-white/60 bg-white/40 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-wine-700">
                {duration / 60}m set
              </span>
            </div>

            <ul className="mt-4 space-y-2">
              {todaySessions.slice(0, 5).map((session) => (
                <li
                  key={session.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/60 bg-white/35 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-wine-900">
                      {session.taskTitle || 'Open focus'}
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-wine-500">
                      {new Date(session.endedAt).toLocaleTimeString(undefined, {
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <span className="flex-shrink-0 rounded-full bg-wine-600/10 px-2 py-1 text-[10px] font-semibold text-wine-700">
                    {session.minutes}m
                  </span>
                </li>
              ))}
              {!todaySessions.length && (
                <li className="rounded-2xl border border-dashed border-wine-400/30 bg-white/20 px-4 py-8 text-center text-xs text-wine-600">
                  No sessions yet today. The first one is the hardest.
                </li>
              )}
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
