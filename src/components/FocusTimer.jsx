import { useMemo, useRef, useState } from 'react'
import { todayStr } from '../hooks/useTasks'
import { isSameDay } from '../hooks/useFocusSessions'
import {
  TONES,
  clearCustomSound,
  loadCustomSound,
  loadSoundPrefs,
  playTone,
  primeAudio,
  saveCustomSound,
  saveSoundPrefs,
} from '../lib/sound'
import Hourglass from './Hourglass'
import AlarmClock from './AlarmClock'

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

export default function FocusTimer({
  tasks,
  toggleTask,
  sessions,
  timer,
  alarm,
  embedded = false,
}) {
  const {
    duration,
    remaining,
    running,
    finished,
    selectedTask,
    activeTask,
    progress,
    setSeconds,
    start,
    pause,
    reset,
    selectTask,
  } = timer
  const [customH, setCustomH] = useState('')
  const [customM, setCustomM] = useState('')
  const [customS, setCustomS] = useState('')
  const [error, setError] = useState('')
  const [sound, setSound] = useState(loadSoundPrefs)
  const [customSound, setCustomSound] = useState(loadCustomSound)
  const [soundError, setSoundError] = useState('')
  const soundFileRef = useRef(null)
  const today = todayStr()

  function updateSound(patch) {
    setSound((prev) => {
      const next = { ...prev, ...patch }
      saveSoundPrefs(next)
      return next
    })
  }

  function pickSound(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('audio/')) {
      setSoundError('That file is not a sound.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setSoundError('Choose a sound under 2 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '')
      if (!saveCustomSound(dataUrl)) {
        setSoundError('That sound is too large. Try a smaller one.')
        return
      }
      setCustomSound(dataUrl)
      updateSound({ tone: 'custom' })
      setSoundError('')
      playTone('custom')
    }
    reader.onerror = () => setSoundError('That sound could not be read.')
    reader.readAsDataURL(file)
  }

  function removeSound() {
    clearCustomSound()
    setCustomSound('')
    if (sound.tone === 'custom') updateSound({ tone: 'chime' })
    setSoundError('')
  }

  const openTasks = useMemo(
    () => tasks.filter((task) => !task.completed),
    [tasks]
  )

  const todaySessions = sessions.filter((session) =>
    isSameDay(session.endedAt, today)
  )
  const todayMinutes = Math.round(
    todaySessions.reduce((sum, session) => sum + session.minutes, 0)
  )

  function submitCustom(event) {
    event.preventDefault()
    const h = Number(customH) || 0
    const m = Number(customM) || 0
    const s = Number(customS) || 0
    if (h > 23 || m > 59 || s > 59) {
      setError('Hours 0–23, minutes and seconds 0–59.')
      return
    }
    const total = h * 3600 + m * 60 + s
    if (total < 1) {
      setError('Set at least one second.')
      return
    }
    setSeconds(total)
    setError('')
    setCustomH('')
    setCustomM('')
    setCustomS('')
  }

  return (
    <div>
      {!embedded && (
        <header className="fx-stagger mb-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.4em] text-cream-200/70">
            Focus
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold leading-none tracking-tight text-cream-100 sm:text-5xl">
            A little time, held gently
          </h1>
          <p className="mt-3 max-w-xl text-sm text-cream-200/80">
            Pick a task, turn the hourglass, and give one thing your full
            attention. Sessions are saved to your day.
          </p>
        </header>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <section className="glass min-w-0 rounded-[1.75rem] p-5 sm:p-7">
          <div className="fx-stagger flex flex-col items-center">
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
                ? 'Time is up — breathe'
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
              {finished && activeTask && activeTask.kind !== 'subject' && (
                <button
                  type="button"
                  onClick={() => {
                    toggleTask(activeTask.id)
                    selectTask('')
                  }}
                  className="rounded-full border border-wine-600/30 bg-wine-600/10 px-4 py-2.5 text-sm font-semibold text-wine-800 transition-colors hover:bg-wine-600/20"
                >
                  Mark done
                </button>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  const next = !sound.enabled
                  updateSound({ enabled: next })
                  if (next) playTone(sound.tone)
                }}
                aria-pressed={sound.enabled}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/35 px-3 py-1.5 font-medium text-wine-700 transition-colors hover:bg-white/60"
              >
                {sound.enabled ? (
                  <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M2.5 6v4h2.5l3.5 3V3L5 6H2.5z"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M11 5.5a3.5 3.5 0 010 5M12.8 3.8a6 6 0 010 8.4"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                  </svg>
                ) : (
                  <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M2.5 6v4h2.5l3.5 3V3L5 6H2.5z"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M11 6l3 4M14 6l-3 4"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
                {sound.enabled ? 'Sound on' : 'Muted'}
              </button>

              <select
                value={sound.tone}
                onChange={(event) => {
                  updateSound({ tone: event.target.value })
                  if (sound.enabled) playTone(event.target.value)
                }}
                disabled={!sound.enabled}
                aria-label="Alarm sound"
                className="rounded-full border border-white/60 bg-white/35 px-2.5 py-1.5 font-medium text-wine-700 transition-colors hover:bg-white/60 disabled:opacity-40"
              >
                {TONES.map((tone) => (
                  <option key={tone.id} value={tone.id}>
                    {tone.label}
                  </option>
                ))}
                {customSound && <option value="custom">My sound</option>}
              </select>

              <input
                ref={soundFileRef}
                type="file"
                accept="audio/*"
                onChange={pickSound}
                className="hidden"
                aria-label="Upload a ringtone"
              />
              <button
                type="button"
                onClick={() => soundFileRef.current?.click()}
                className="rounded-full border border-white/60 bg-white/35 px-2.5 py-1.5 font-medium text-wine-700 transition-colors hover:bg-white/60"
              >
                {customSound ? 'Replace sound' : 'Upload sound'}
              </button>
              {customSound && (
                <button
                  type="button"
                  onClick={removeSound}
                  className="rounded-full px-2 py-1.5 font-medium text-wine-500 transition-colors hover:bg-red-100/70 hover:text-red-700"
                >
                  Remove
                </button>
              )}

              <button
                type="button"
                onClick={() => playTone(sound.tone)}
                disabled={!sound.enabled}
                className="rounded-full px-2.5 py-1.5 font-medium text-wine-600 transition-colors hover:bg-white/60 hover:text-wine-900 disabled:opacity-40"
              >
                Test
              </button>
            </div>

            {soundError && (
              <p role="alert" className="mt-2 text-center text-[11px] font-medium text-red-700">
                {soundError}
              </p>
            )}
          </div>
        </section>

        <div className="min-w-0 space-y-6">
          {alarm && <AlarmClock alarm={alarm} sound={sound} />}

          <section className="glass fx-stagger rounded-[1.75rem] p-5">
            <h2 className="font-serif text-xl font-semibold leading-none text-wine-900">
              Set your session
            </h2>

            <div className="fx-stagger mt-4 flex flex-wrap gap-1.5">
              {PRESETS.map((minutes) => {
                const active = duration === minutes * 60
                return (
                  <button
                    key={minutes}
                    type="button"
                    onClick={() => setSeconds(minutes * 60)}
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

            <form onSubmit={submitCustom} className="mt-3">
              <div className="flex items-end gap-2">
                {[
                  { value: customH, set: setCustomH, max: 23, label: 'Hours', short: 'hr' },
                  { value: customM, set: setCustomM, max: 59, label: 'Minutes', short: 'min' },
                  { value: customS, set: setCustomS, max: 59, label: 'Seconds', short: 'sec' },
                ].map((field) => (
                  <label
                    key={field.label}
                    className="flex min-w-0 flex-1 flex-col gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-wine-600"
                  >
                    {field.short}
                    <input
                      type="number"
                      min="0"
                      max={field.max}
                      value={field.value}
                      onChange={(event) => field.set(event.target.value)}
                      placeholder="0"
                      aria-label={`Custom focus ${field.label.toLowerCase()}`}
                      disabled={running}
                      className="field w-full px-2 py-2 text-center font-sans text-sm tracking-normal disabled:opacity-50"
                    />
                  </label>
                ))}
                <button
                  type="submit"
                  disabled={running}
                  className="mb-[1px] rounded-full border border-wine-600/25 bg-wine-600/10 px-4 py-2 text-xs font-semibold text-wine-800 transition-colors hover:bg-wine-600/20 disabled:opacity-40"
                >
                  Set
                </button>
              </div>
            </form>
            {error && (
              <p role="alert" className="mt-2 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <label className="mt-4 flex flex-col gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-700">
              Focus on
              <select
                value={selectedTask}
                onChange={(event) => selectTask(event.target.value)}
                className="field max-w-full font-sans text-sm tracking-normal"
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

          <section className="glass fx-stagger rounded-[1.75rem] p-5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl font-semibold leading-none text-wine-900">
                  Today
                </h2>
                <p className="mt-1 text-xs text-wine-700">
                  {todaySessions.length} session
                  {todaySessions.length === 1 ? '' : 's'} · {todayMinutes} min focus
                </p>
              </div>
              <span className="rounded-full border border-white/60 bg-white/40 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-wine-700">
                {duration / 60}m set
              </span>
            </div>

            <ul className="fx-stagger mt-4 space-y-2">
              {todaySessions.slice(0, 5).map((session) => (
                <li
                  key={session.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/60 bg-white/35 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-wine-900">
                      {session.taskTitle ||
                        (session.subjectName
                          ? `Study ${session.subjectName}`
                          : 'Open focus')}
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
                  No sessions yet today. Start with one.
                </li>
              )}
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
