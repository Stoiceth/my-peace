import { useEffect, useId, useState } from 'react'
import { formatAlarmTime, isValidAlarmTime } from '../hooks/useAlarmClock'
import SoundSettings from './SoundSettings'

const DIAL_R = 112
const DIAL_CIRCUMFERENCE = 2 * Math.PI * DIAL_R

function polar(cx, cy, radius, degrees) {
  const radians = ((degrees - 90) * Math.PI) / 180
  return [cx + radius * Math.cos(radians), cy + radius * Math.sin(radians)]
}

function BellIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M10 2.8a4.6 4.6 0 0 0-4.6 4.6v3.1L4 13.2h12l-1.4-2.7V7.4A4.6 4.6 0 0 0 10 2.8Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M8 15.5a2.2 2.2 0 0 0 4 0"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function dialTickStrokeWidth(major) {
  return major ? 2.1 : 1.05
}

function formatTimeOfDay(value) {
  return new Date(value).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function dayLabel(value, now = new Date()) {
  const date = new Date(value)
  const tomorrow = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1
  )
  if (date.toDateString() === now.toDateString()) return 'today'
  if (date.toDateString() === tomorrow.toDateString()) return 'tomorrow'
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

function rowStatus(alarm, now) {
  if (alarm.ringing) return 'Ringing now'
  if (!alarm.enabled) return 'Off'
  const label = formatTimeOfDay(alarm.nextAt)
  if (alarm.snoozed) return `Snoozed until ${label}`
  const day = dayLabel(alarm.nextAt, now)
  return day === 'today' ? 'Today' : day === 'tomorrow' ? 'Tomorrow' : day
}

function statusFor(alarm) {
  if (alarm.ringingAlarm) {
    return `Ringing now — ${formatAlarmTime(alarm.ringingAlarm.time)} is sounding.`
  }
  if (!alarm.enabled) return 'Alarm is off.'
  if (!alarm.nextAlarm || !Number.isFinite(alarm.nextAlarm.nextAt)) {
    return 'Alarm is on.'
  }

  const next = alarm.nextAlarm
  const label = formatTimeOfDay(next.nextAt)
  if (next.snoozed) return `Snoozed until ${label}.`
  return `Alarm set for ${label} ${dayLabel(next.nextAt)}.`
}

// The alarm page keeps the round alarm dial and its Now / Next ring cards in
// the glass panel, alongside one form to add alarms, the alarm list, sound and
// snooze rows. The hanging pocket watch lives outside the panel on the page.
export default function AlarmClock({ alarm, sound }) {
  const [draftTime, setDraftTime] = useState('07:00')
  const [now, setNow] = useState(() => new Date())
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const gid = (name) => `alarm-${uid}-${name}`

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000)
    return () => window.clearInterval(id)
  }, [])

  const valid = isValidAlarmTime(draftTime)
  const ringing = alarm.ringing
  const ringingAlarm = alarm.ringingAlarm
  const enabled = alarm.enabled
  const nextAlarm = alarm.nextAlarm
  const snoozeOn = alarm.snoozeEnabled !== false
  const soundPrefs = sound?.prefs
  const sortedAlarms = [...alarm.alarms].sort((a, b) =>
    a.time.localeCompare(b.time)
  )

  function submit(event) {
    event.preventDefault()
    if (!valid) return
    alarm.addAlarm(draftTime)
  }

  const dialAlarm = ringingAlarm ?? nextAlarm
  const dialEyebrow = ringing
    ? 'Ringing now'
    : dialAlarm
      ? dialAlarm.snoozed
        ? 'Snoozed until'
        : 'Next alarm'
      : 'Alarm off'
  const dialTime = dialAlarm
    ? ringing
      ? formatAlarmTime(dialAlarm.time)
      : formatTimeOfDay(dialAlarm.nextAt)
    : formatAlarmTime(valid ? draftTime : '07:00')

  const nowLabel = formatTimeOfDay(now)
  const nextCardTitle = nextAlarm?.snoozed ? 'Snoozed until' : 'Next ring'
  const nextCardValue = ringing
    ? 'Now'
    : nextAlarm
      ? formatTimeOfDay(nextAlarm.nextAt)
      : '—'
  const nextCardActive = Boolean(nextAlarm) || ringing

  let dialProgress = 0
  if (ringing) {
    dialProgress = 1
  } else if (nextAlarm && Number.isFinite(nextAlarm.nextAt)) {
    const minutesLeft = Math.max(0, (nextAlarm.nextAt - now.getTime()) / 60000)
    dialProgress = Math.min(1, Math.max(0.06, 1 - minutesLeft / (24 * 60)))
  }

  const switchBase =
    'relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full border transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50 focus-visible:ring-offset-2 disabled:opacity-40'
  const switchOn =
    'border-wine-700/30 bg-gradient-to-b from-wine-600 to-wine-800'
  const switchOff = 'border-white/70 bg-white/50'
  const knob = (on) =>
    `inline-block h-4 w-4 rounded-full bg-cream-50 shadow-[0_2px_4px_rgba(43,0,8,0.3)] transition-transform duration-200 motion-reduce:transition-none ${
      on ? 'translate-x-[23px]' : 'translate-x-[3px]'
    }`

  return (
    <section
      aria-labelledby="alarm-clock-title"
      className={`glass fx-stagger overflow-hidden rounded-[1.75rem] p-5 sm:p-7 ${
        ringing ? 'ring-2 ring-wine-500/40' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-wine-500">
            Study Hub · Alarm
          </p>
          <h2
            id="alarm-clock-title"
            className="mt-1.5 font-serif text-2xl font-semibold leading-none text-wine-900 sm:text-3xl"
          >
            Alarm clock
          </h2>
        </div>
        <span
          className={`mt-0.5 flex-shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
            ringing
              ? 'bg-wine-700 text-cream-100'
              : enabled
                ? 'border border-wine-600/25 bg-wine-600/10 text-wine-800'
                : 'border border-white/70 bg-white/40 text-wine-500'
          }`}
        >
          {ringing ? 'Ringing' : enabled ? 'On' : 'Off'}
        </span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1fr)] lg:items-start">
        {/* The round alarm clock dial and its two time cards stay in the box. */}
        <div
          data-alarm-dial="true"
          className="flex min-w-0 flex-col items-center"
        >
          <div className="relative aspect-square w-full max-w-[264px]">
            <svg
              viewBox="0 0 240 240"
              className="absolute inset-0 h-full w-full"
              role="presentation"
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <radialGradient
                  id={gid('face')}
                  cx="42%"
                  cy="36%"
                  r="78%"
                >
                  <stop offset="0" stopColor="#fffef9" />
                  <stop offset="0.58" stopColor="#fbf4e2" />
                  <stop offset="1" stopColor="#ecdcb9" />
                </radialGradient>
                <linearGradient id={gid('arc')} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#8d2b47" />
                  <stop offset="0.55" stopColor="#c18a3d" />
                  <stop offset="1" stopColor="#f0d28b" />
                </linearGradient>
                <radialGradient id={gid('glow')} cx="50%" cy="50%" r="50%">
                  <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
                  <stop offset="0.7" stopColor="#ffffff" stopOpacity="0" />
                  <stop offset="1" stopColor="#ffffff" stopOpacity="0.5" />
                </radialGradient>
              </defs>

              <circle
                cx="120"
                cy="120"
                r={DIAL_R}
                fill="none"
                stroke="rgba(117, 22, 46, 0.12)"
                strokeWidth="6"
              />
              {dialProgress > 0 && (
                <circle
                  cx="120"
                  cy="120"
                  r={DIAL_R}
                  fill="none"
                  stroke={`url(#${gid('arc')})`}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={DIAL_CIRCUMFERENCE}
                  strokeDashoffset={
                    DIAL_CIRCUMFERENCE * (1 - dialProgress)
                  }
                  transform="rotate(-90 120 120)"
                />
              )}

              <circle
                cx="120"
                cy="120"
                r="104"
                fill={`url(#${gid('face')})`}
                stroke="rgba(255, 255, 255, 0.85)"
                strokeWidth="2"
              />
              <circle
                cx="120"
                cy="120"
                r="101"
                fill="none"
                stroke="#b98943"
                strokeWidth="1.2"
                opacity="0.55"
              />
              <circle
                cx="120"
                cy="120"
                r="96.5"
                fill="none"
                stroke={`url(#${gid('glow')})`}
                strokeWidth="9"
              />

              {Array.from({ length: 60 }, (_, index) => {
                const major = index % 5 === 0
                const [x1, y1] = polar(120, 120, 92, index * 6)
                const [x2, y2] = polar(
                  120,
                  120,
                  major ? 81 : 86.5,
                  index * 6
                )
                return (
                  <line
                    key={index}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={major ? '#75162e' : '#8d2b47'}
                    strokeWidth={dialTickStrokeWidth(major)}
                    strokeLinecap="round"
                    opacity={major ? 0.78 : 0.36}
                  />
                )
              })}
            </svg>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-10 text-center">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-b from-wine-600 to-wine-800 text-cream-100 shadow-[0_10px_20px_-10px_rgba(58,0,12,0.9),inset_0_1px_0_rgba(255,255,255,0.22)] ${
                  ringing ? 'motion-safe:animate-pulse' : ''
                }`}
              >
                <BellIcon className="h-4 w-4" />
              </span>
              <p className="mt-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-wine-500">
                {dialEyebrow}
              </p>
              <p className="mt-0.5 font-serif text-[26px] font-semibold leading-none tabular-nums text-wine-900 sm:text-[32px]">
                {dialTime}
              </p>
            </div>
          </div>

          <div className="mt-5 grid w-full max-w-[280px] grid-cols-2 gap-2.5">
            <div className="min-w-0 rounded-2xl border border-white/65 bg-white/40 px-3.5 py-3">
              <p className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-wine-600">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-cream-500"
                />
                Now
              </p>
              <p className="mt-1 truncate font-serif text-xl font-semibold tabular-nums leading-none text-wine-900">
                {nowLabel}
              </p>
            </div>
            <div
              className={`min-w-0 rounded-2xl px-3.5 py-3 ${
                nextCardActive
                  ? 'border border-transparent bg-gradient-to-b from-wine-600 to-wine-800 text-cream-100 shadow-[0_16px_30px_-18px_rgba(58,0,12,0.9),inset_0_1px_0_rgba(255,255,255,0.22)]'
                  : 'border border-white/65 bg-white/40'
              }`}
            >
              <p
                className={`flex items-center gap-1.5 truncate text-[9px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] ${
                  nextCardActive ? 'text-cream-200/80' : 'text-wine-600'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 flex-shrink-0 rounded-full ${
                    nextCardActive ? 'bg-amber-300' : 'bg-wine-300/70'
                  }`}
                />
                {nextCardTitle}
              </p>
              <p
                className={`mt-1 truncate font-serif text-xl font-semibold tabular-nums leading-none ${
                  nextCardActive ? 'text-cream-50' : 'text-wine-600'
                }`}
              >
                {nextCardValue}
              </p>
            </div>
          </div>
        </div>

        {/* Add an alarm, the list, sound, snooze, and live status */}
        <div className="min-w-0 space-y-4">
          <form
            onSubmit={submit}
            className="rounded-2xl border border-white/60 bg-white/35 px-4 py-3.5"
          >
            <div className="flex flex-wrap items-end gap-2">
              <label className="flex min-w-0 flex-1 basis-36 flex-col gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-700">
                New alarm
                <input
                  type="time"
                  value={draftTime}
                  onChange={(event) => setDraftTime(event.target.value)}
                  aria-label="Alarm time"
                  className="field min-w-0 font-sans text-base font-semibold tracking-normal"
                />
              </label>
              <button
                type="submit"
                disabled={!valid}
                className="btn-wine px-4 py-2.5 text-sm font-semibold disabled:opacity-45"
              >
                Set alarm
              </button>
            </div>
          </form>

          {sortedAlarms.length > 0 ? (
            <ul aria-label="Alarms" className="space-y-2">
              {sortedAlarms.map((item) => {
                const label = formatAlarmTime(item.time)
                return (
                  <li
                    key={item.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
                      item.ringing
                        ? 'border-wine-500/40 bg-wine-600/10'
                        : item.enabled
                          ? 'border-white/65 bg-white/45'
                          : 'border-white/50 bg-white/25'
                    }`}
                  >
                    <div className="min-w-0">
                      <p
                        className={`font-serif text-xl font-semibold leading-none tabular-nums ${
                          item.enabled ? 'text-wine-900' : 'text-wine-600'
                        }`}
                      >
                        {label}
                      </p>
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-wine-500">
                        {rowStatus(item, now)}
                      </p>
                    </div>
                    <div className="flex flex-shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={item.enabled}
                        aria-label={`Alarm at ${label}`}
                        onClick={() => alarm.toggleAlarm(item.id)}
                        className={`${switchBase} ${
                          item.enabled ? switchOn : switchOff
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={knob(item.enabled)}
                        />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete alarm at ${label}`}
                        onClick={() => alarm.removeAlarm(item.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-wine-500 transition-colors hover:bg-white/65 hover:text-wine-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50"
                      >
                        <svg
                          className="h-3.5 w-3.5"
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M4 4l8 8M12 4l-8 8"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                        </svg>
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="rounded-2xl border border-dashed border-white/55 bg-white/20 px-4 py-3 text-center text-xs text-wine-600">
              No alarms yet — pick a time above.
            </p>
          )}

          {sound && <SoundSettings {...sound} variant="rows" />}

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/60 bg-white/35 px-4 py-3">
            <div className="min-w-0">
              <p
                id="alarm-snooze-label"
                className="text-sm font-semibold text-wine-900"
              >
                Snooze
              </p>
              <p className="mt-0.5 text-[11px] text-wine-600">
                Five more minutes before the alarm rings again.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={snoozeOn}
              aria-labelledby="alarm-snooze-label"
              onClick={() => alarm.setSnoozeEnabled(!snoozeOn)}
              className={`${switchBase} ${snoozeOn ? switchOn : switchOff}`}
            >
              <span aria-hidden="true" className={knob(snoozeOn)} />
            </button>
          </div>

          <div
            aria-live="polite"
            className={`rounded-2xl border px-4 py-3 ${
              ringing
                ? 'border-wine-500/35 bg-wine-600/10'
                : 'border-white/60 bg-white/35'
            }`}
          >
            <p
              className={`flex items-start gap-2 text-xs font-medium ${
                ringing ? 'text-wine-900' : 'text-wine-700'
              }`}
            >
              <span
                aria-hidden="true"
                className={`mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full ${
                  ringing
                    ? 'bg-wine-700 motion-safe:animate-pulse'
                    : enabled
                      ? 'bg-amber-500'
                      : 'bg-wine-300/70'
                }`}
              />
              {statusFor(alarm)}
            </p>
            {enabled && soundPrefs && !soundPrefs.enabled && (
              <p className="mt-1.5 pl-3.5 text-[11px] text-wine-500">
                Sound is muted — the alarm will only show on screen.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
