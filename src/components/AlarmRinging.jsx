import { useEffect, useRef } from 'react'

export default function AlarmRinging({ alarm }) {
  const stopRef = useRef(null)
  const { ringing, stopRinging, snoozeAlarm } = alarm

  useEffect(() => {
    if (!ringing) return undefined
    const focusTimer = window.setTimeout(() => stopRef.current?.focus(), 60)
    function onKey(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        stopRinging()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKey)
    }
  }, [ringing, stopRinging])

  if (!ringing) return null

  const clock = new Date().toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex justify-center px-3 sm:bottom-6">
      <div
        role="alertdialog"
        aria-labelledby="alarm-ringing-title"
        aria-describedby="alarm-ringing-desc"
        className="glass pointer-events-auto w-full max-w-md rounded-[1.75rem] border-wine-400/60 p-4 animate-fade-in sm:p-5"
      >
        <div className="flex items-start gap-3">
          <span className="relative flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-wine-600 to-wine-800 text-cream-100 shadow-[0_12px_24px_-12px_rgba(58,0,12,0.9)]">
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-wine-500/50 animate-ping"
            />
            <svg
              className="relative h-5 w-5"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M10 2.6a4.5 4.5 0 00-4.5 4.5v3.2L4 13h12l-1.5-2.7V7.1A4.5 4.5 0 0010 2.6z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M8 15.4a2.2 2.2 0 004 0"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-wine-500">
              Alarm clock · {clock}
            </p>
            <h2
              id="alarm-ringing-title"
              className="mt-0.5 font-serif text-2xl font-semibold leading-none text-wine-900"
            >
              Time to wake up
            </h2>
            <p id="alarm-ringing-desc" className="mt-1 text-xs text-wine-700">
              {alarm.snoozeEnabled === false
                ? 'Stop the chime to silence it.'
                : 'Stop the chime, or take five more minutes.'}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                ref={stopRef}
                type="button"
                onClick={() => stopRinging()}
                className="btn-wine px-4 py-2 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50 focus-visible:ring-offset-2"
              >
                Stop alarm
              </button>
              {alarm.snoozeEnabled !== false && (
                <button
                  type="button"
                  onClick={() => snoozeAlarm()}
                  className="rounded-full border border-white/70 bg-white/50 px-4 py-2 text-sm font-medium text-wine-800 transition-colors hover:bg-white/75"
                >
                  Snooze 5 min
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
