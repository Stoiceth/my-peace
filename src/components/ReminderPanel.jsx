import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { isValidReminderTime } from '../hooks/useTaskReminders'

function formatUpcomingAt(at) {
  const date = new Date(at)
  const now = new Date()
  const dayDiff = Math.round(
    (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) /
      86400000
  )
  const time = date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
  if (dayDiff === 0) return `Today \u00b7 ${time}`
  if (dayDiff === 1) return `Tomorrow \u00b7 ${time}`
  const day = date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
  return `${day} \u00b7 ${time}`
}

function Toggle({ checked, onChange, label, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-10 flex-shrink-0 items-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-100 disabled:opacity-50 ${
        checked
          ? 'border-wine-700/40 bg-gradient-to-b from-wine-600 to-wine-800'
          : 'border-white/70 bg-white/50'
      }`}
    >
      <span
        aria-hidden="true"
        className={`inline-block h-4 w-4 rounded-full bg-white shadow-[0_2px_5px_rgba(58,0,12,0.35)] transition-transform duration-200 motion-reduce:transition-none ${
          checked ? 'translate-x-[1.125rem]' : 'translate-x-[0.25rem]'
        }`}
      />
    </button>
  )
}

function ReminderRow({
  label,
  hint,
  timeLabel,
  enabled,
  time,
  onToggle,
  onTime,
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5 rounded-2xl border border-white/60 bg-white/35 p-3.5">
      <Toggle
        checked={enabled}
        onChange={onToggle}
        label={`${label} reminder`}
      />
      <div className="min-w-[7.5rem] flex-1">
        <p className="text-sm font-semibold leading-tight text-wine-900">
          {label}
        </p>
        <p className="mt-0.5 text-[11px] leading-snug text-wine-600">{hint}</p>
      </div>
      <input
        type="time"
        value={time}
        disabled={!enabled}
        onChange={(event) => onTime(event.target.value)}
        aria-label={timeLabel}
        className="field ml-auto w-[7.25rem] flex-shrink-0 px-2.5 py-1.5 text-xs disabled:opacity-45"
      />
    </div>
  )
}

function permissionCopy(permission) {
  switch (permission) {
    case 'granted':
      return {
        badge: 'Allowed',
        tone: 'ok',
        text: 'System alerts are allowed. Reminders also show inside My Peace.',
      }
    case 'denied':
      return {
        badge: 'Blocked',
        tone: 'warn',
        text: "Browser notifications are blocked in your browser's site settings. In-app reminders still appear while My Peace is open.",
      }
    case 'unsupported':
      return {
        badge: 'Not supported',
        tone: 'muted',
        text: "This browser can't show system notifications. In-app reminders still appear while My Peace is open.",
      }
    default:
      return {
        badge: 'Not enabled',
        tone: 'muted',
        text: 'Allow browser notifications to get alerts while My Peace is open in a tab or installed on your device.',
      }
  }
}

const TONE_CLASSES = {
  ok: 'bg-emerald-600/15 text-emerald-800',
  warn: 'bg-amber-500/20 text-amber-900',
  muted: 'bg-wine-600/10 text-wine-700',
}

export default function ReminderPanel({ open, onClose, reminders }) {
  const {
    settings,
    enabled,
    permission,
    upcoming,
    enableReminders,
    disableReminders,
    requestPermission,
    testNotification,
    updateBefore,
    updateDue,
  } = reminders

  const [feedback, setFeedback] = useState(null)
  const [pending, setPending] = useState(null)
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const triggerRef = useRef(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return undefined
    setFeedback(null)
    setPending(null)
    triggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 60)

    function handleKey(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current?.()
        return
      }
      if (event.key !== 'Tab') return
      const dialog = dialogRef.current
      if (!dialog) return
      const focusables = [
        ...dialog.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        ),
      ].filter(
        (el) =>
          !el.hasAttribute('disabled') &&
          el.tabIndex >= 0 &&
          el.getClientRects().length > 0
      )
      if (!focusables.length) {
        event.preventDefault()
        return
      }
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (!dialog.contains(document.activeElement)) {
        event.preventDefault()
        first.focus()
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKey)
    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKey)
      const trigger = triggerRef.current
      triggerRef.current = null
      if (trigger && document.contains(trigger)) {
        window.setTimeout(() => {
          if (document.contains(trigger)) trigger.focus({ preventScroll: true })
        }, 0)
      }
    }
  }, [open])

  if (!open) return null

  const copy = permissionCopy(permission)

  async function handleEnable() {
    if (pending) return
    setPending('toggle')
    setFeedback(null)
    try {
      const result = await enableReminders()
      if (result === 'denied') {
        setFeedback(
          'Browser notifications are blocked, so reminders will show inside My Peace while it is open.'
        )
      } else if (result === 'unsupported') {
        setFeedback(
          'System notifications are not supported here, so reminders will show inside My Peace while it is open.'
        )
      } else if (result === 'default') {
        setFeedback(
          'Reminders are on for in-app alerts. Allow browser notifications to get system alerts too.'
        )
      }
    } finally {
      setPending(null)
    }
  }

  async function handleAllow() {
    if (pending) return
    setPending('permission')
    setFeedback(null)
    try {
      const result = await requestPermission()
      if (result === 'granted') {
        setFeedback('Browser notifications allowed.')
      } else if (result === 'denied') {
        setFeedback(
          'Browser notifications are blocked. In-app reminders still work while My Peace is open.'
        )
      } else {
        setFeedback(
          'No problem — in-app reminders still work while My Peace is open.'
        )
      }
    } finally {
      setPending(null)
    }
  }

  async function handleTest() {
    if (pending) return
    setPending('test')
    setFeedback(null)
    try {
      const ok = await testNotification()
      setFeedback(
        ok
          ? 'Test notification sent.'
          : 'Could not send a test notification. Check your browser notification settings.'
      )
    } finally {
      setPending(null)
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reminder-panel-title"
      data-reminder-panel="true"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close deadline reminders"
        onClick={() => onCloseRef.current?.()}
        className="absolute inset-0 cursor-default bg-wine-950/75 backdrop-blur-md animate-fade-in"
      />
      <div
        ref={dialogRef}
        className="glass animate-day-zoom relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-[1.75rem]"
      >
        <header className="flex items-start justify-between gap-3 border-b border-white/50 p-5">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-wine-600">
              Agenda
            </p>
            <h2
              id="reminder-panel-title"
              className="mt-1 font-serif text-2xl font-semibold leading-none text-wine-900"
            >
              Deadline reminders
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={() => onCloseRef.current?.()}
            aria-label="Close deadline reminders"
            data-reminder-close="true"
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-white/70 bg-white/40 text-wine-700 transition-colors hover:bg-white/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3.5 3.5l9 9M12.5 3.5l-9 9"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

        <div className="scroll-wine min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          <p className="text-xs leading-relaxed text-wine-700">
            A gentle nudge the day before and on the day a task is due. Tasks
            without a due date are skipped.
          </p>

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-wine-600/15 bg-wine-600/[0.06] p-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-wine-900">
                Remind me about deadlines
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-wine-600">
                In-app nudges, plus browser notifications when allowed.
              </p>
            </div>
            <Toggle
              checked={enabled}
              onChange={(next) => {
                if (next) handleEnable()
                else {
                  disableReminders()
                  setFeedback(null)
                }
              }}
              label="Deadline reminders"
              disabled={pending === 'toggle'}
            />
          </div>

          <div
            className={`space-y-2.5 transition-opacity ${
              enabled ? 'opacity-100' : 'opacity-70'
            }`}
          >
            <ReminderRow
              label="Day before"
              hint="The evening before it's due"
              timeLabel="Day before reminder time"
              enabled={settings.before.enabled}
              time={settings.before.time}
              onToggle={(value) => updateBefore({ enabled: value })}
              onTime={(value) => {
                if (isValidReminderTime(value)) updateBefore({ time: value })
              }}
            />
            <ReminderRow
              label="Due day"
              hint="On the morning it's due"
              timeLabel="Due day reminder time"
              enabled={settings.due.enabled}
              time={settings.due.time}
              onToggle={(value) => updateDue({ enabled: value })}
              onTime={(value) => {
                if (isValidReminderTime(value)) updateDue({ time: value })
              }}
            />
          </div>

          <div className="rounded-2xl border border-white/60 bg-white/35 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-wine-600">
                  Browser notifications
                </p>
                <span
                  className={`rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] ${TONE_CLASSES[copy.tone]}`}
                >
                  {copy.badge}
                </span>
              </div>
              {permission === 'default' && (
                <button
                  type="button"
                  onClick={handleAllow}
                  disabled={pending === 'permission'}
                  className="btn-wine px-3.5 py-1.5 text-xs font-semibold disabled:opacity-60"
                >
                  {pending === 'permission' ? 'Asking…' : 'Allow'}
                </button>
              )}
              {permission === 'granted' && (
                <button
                  type="button"
                  onClick={handleTest}
                  disabled={pending === 'test'}
                  className="rounded-full border border-white/70 bg-white/55 px-3.5 py-1.5 text-xs font-semibold text-wine-800 transition-colors hover:bg-white/80 disabled:opacity-60"
                >
                  {pending === 'test' ? 'Sending…' : 'Send test'}
                </button>
              )}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-wine-600">
              {copy.text}
            </p>
            {feedback && (
              <p
                role="status"
                className="mt-2 rounded-xl bg-cream-100/80 px-3 py-2 text-[11px] leading-relaxed text-wine-700"
              >
                {feedback}
              </p>
            )}
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-wine-600">
              Coming up
            </p>
            {!enabled ? (
              <p className="mt-2 rounded-2xl border border-dashed border-wine-400/30 bg-white/20 px-4 py-5 text-center text-xs leading-relaxed text-wine-600">
                Turn reminders on to see the next nudges.
              </p>
            ) : upcoming.length === 0 ? (
              <p className="mt-2 rounded-2xl border border-dashed border-wine-400/30 bg-white/20 px-4 py-5 text-center text-xs leading-relaxed text-wine-600">
                No upcoming reminders. Give a task a due date to see it here.
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {upcoming.map((item) => (
                  <li
                    key={`${item.task.id}-${item.kind}`}
                    className="flex items-start justify-between gap-3 rounded-xl border border-white/60 bg-white/35 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-wine-900">
                        {item.task.title}
                      </p>
                      <p className="mt-0.5 text-[10px] text-wine-600">
                        {item.kind === 'before' ? 'Day before' : 'Due day'} ·{' '}
                        {formatUpcomingAt(item.at)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <p className="text-[11px] leading-relaxed text-wine-500">
            Reminders are checked while My Peace is open in a tab or installed
            app, and missed nudges catch up when you return that day.
          </p>
        </div>
      </div>
    </div>,
    document.body
  )
}
