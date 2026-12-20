import { useState } from 'react'
import { formatAlarmTime, isValidAlarmTime } from '../hooks/useAlarmClock'

function statusFor(alarm) {
  if (alarm.ringing) return 'Ringing now — the alarm is sounding.'
  if (!alarm.enabled) return 'Alarm is off.'
  if (!alarm.nextAt) return 'Alarm is on.'

  const next = new Date(alarm.nextAt)
  const now = new Date()
  const label = next.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
  if (alarm.snoozed) return `Snoozed until ${label}.`

  const tomorrow = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1
  )
  if (next.toDateString() === now.toDateString()) {
    return `Alarm set for ${label} today.`
  }
  if (next.toDateString() === tomorrow.toDateString()) {
    return `Alarm set for ${label} tomorrow.`
  }
  return `Alarm set for ${label}.`
}

export default function AlarmClock({ alarm, sound }) {
  const [draftTime, setDraftTime] = useState(() =>
    isValidAlarmTime(alarm.time) ? alarm.time : '07:00'
  )
  const valid = isValidAlarmTime(draftTime)
  const ringing = alarm.ringing

  function submit(event) {
    event.preventDefault()
    if (!valid) return
    alarm.setAlarmTime(draftTime)
  }

  return (
    <section
      aria-labelledby="alarm-clock-title"
      className={`glass fx-stagger rounded-[1.75rem] p-5 ${
        ringing ? 'ring-2 ring-wine-500/40' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2
            id="alarm-clock-title"
            className="font-serif text-xl font-semibold leading-none text-wine-900"
          >
            Alarm clock
          </h2>
          <p className="mt-1.5 text-xs text-wine-700">
            Set a clock time and it rings wherever you are in My Peace.
          </p>
        </div>
        <span
          className={`mt-0.5 flex-shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
            ringing
              ? 'bg-wine-700 text-cream-100'
              : alarm.enabled
                ? 'border border-wine-600/25 bg-wine-600/10 text-wine-800'
                : 'border border-white/70 bg-white/40 text-wine-500'
          }`}
        >
          {ringing ? 'Ringing' : alarm.enabled ? 'On' : 'Off'}
        </span>
      </div>

      <form onSubmit={submit} className="mt-4 flex flex-wrap items-end gap-2">
        <label className="flex min-w-0 flex-1 basis-32 flex-col gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-700">
          Ring at
          <input
            type="time"
            value={draftTime}
            onChange={(event) => setDraftTime(event.target.value)}
            aria-label="Alarm time"
            className="field min-w-0 font-sans text-sm tracking-normal"
          />
        </label>
        <button
          type="submit"
          disabled={!valid}
          className="btn-wine px-4 py-2.5 text-sm font-semibold disabled:opacity-45"
        >
          Set alarm
        </button>
        {alarm.enabled && (
          <button
            type="button"
            onClick={alarm.turnOffAlarm}
            className="rounded-full border border-white/60 bg-white/40 px-4 py-2.5 text-sm font-medium text-wine-700 transition-colors hover:bg-white/65"
          >
            Turn off
          </button>
        )}
      </form>

      <p
        aria-live="polite"
        className={`mt-3 text-xs font-medium ${
          ringing ? 'text-wine-800' : 'text-wine-700'
        }`}
      >
        {statusFor(alarm)}
      </p>

      {alarm.enabled && sound && !sound.enabled && (
        <p className="mt-1.5 text-[11px] text-wine-500">
          Sound is muted — the alarm will only show on screen. Turn Sound on
          above to hear {formatAlarmTime(alarm.time)}.
        </p>
      )}
    </section>
  )
}
