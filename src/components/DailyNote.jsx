import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const EXIT_MS = 240

function formatDay(date) {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

// The note of the day: one floating motivation line, shown once after boot.
export default function DailyNote({ quote, onContinue }) {
  const [leaving, setLeaving] = useState(false)
  const buttonRef = useRef(null)
  const exitTimerRef = useRef(null)
  const leavingRef = useRef(false)
  const open = Boolean(quote)

  useEffect(() => {
    if (!open) return undefined
    leavingRef.current = false
    setLeaving(false)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => buttonRef.current?.focus(), 80)

    function handleKey(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        close()
      } else if (event.key === 'Tab') {
        event.preventDefault()
        buttonRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handleKey)
    return () => {
      window.clearTimeout(focusTimer)
      window.clearTimeout(exitTimerRef.current)
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKey)
    }
    // close only reads refs and state setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  function close() {
    if (leavingRef.current) return
    leavingRef.current = true
    setLeaving(true)
    window.clearTimeout(exitTimerRef.current)
    exitTimerRef.current = window.setTimeout(() => onContinue?.(), EXIT_MS)
  }

  if (!open) return null

  return createPortal(
    <div
      className={`fixed inset-0 z-[110] flex items-center justify-center overflow-x-hidden overflow-y-auto p-4 sm:p-6 ${
        leaving ? 'daily-note-leaving' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-note-title"
    >
      <div
        aria-hidden="true"
        className="daily-note-backdrop absolute inset-0 bg-wine-950/70 backdrop-blur-md"
      />

      <div className="daily-note-drop relative w-full max-w-md py-5">
        <div className="animate-float-a relative" style={{ animationDelay: '700ms' }}>
          <span
            aria-hidden="true"
            className="absolute -inset-5 -z-10 rounded-[2.5rem] bg-cream-100/15 blur-3xl"
          />
          <span
            aria-hidden="true"
            className="daily-note-tape absolute -top-2 left-1/2 z-10 h-6 w-28 -translate-x-1/2 -rotate-2 rounded-[3px] border border-white/70 bg-cream-50/75 shadow-[0_8px_16px_-12px_rgba(58,0,12,0.7)] backdrop-blur-[2px]"
          />

          <div className="daily-note-paper relative rotate-[-1.1deg] rounded-[1.6rem] border border-white/80 px-5 pb-5 pt-8 shadow-[0_50px_90px_-40px_rgba(20,0,5,0.9),0_18px_36px_-30px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.95)] sm:px-8 sm:pb-7 sm:pt-9">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-1 -top-5 font-serif text-[7rem] leading-none text-wine-600/10"
            >
              “
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 -right-2 font-serif text-[7rem] leading-none text-wine-600/10"
            >
              ”
            </span>

            <div className="relative">
              <p className="text-center text-[9px] font-semibold uppercase tracking-[0.34em] text-wine-500">
                A note for today
              </p>

              <h2
                id="daily-note-title"
                className="scroll-wine mx-auto mt-4 max-h-[42vh] overflow-y-auto px-1 text-center font-serif text-[1.55rem] font-medium italic leading-snug text-wine-900 sm:text-[1.75rem]"
              >
                “{quote.text}”
              </h2>

              <p className="mt-4 text-center text-[10px] font-semibold uppercase tracking-[0.24em] text-wine-500">
                — {quote.author || 'Stoiz'}
              </p>

              <div aria-hidden="true" className="mt-6 flex items-center gap-3">
                <span className="h-px flex-1 bg-gradient-to-r from-transparent to-wine-600/25" />
                <span className="h-1.5 w-1.5 rotate-45 bg-wine-600/30" />
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-wine-600/25" />
              </div>

              <button
                ref={buttonRef}
                type="button"
                onClick={close}
                className="btn-wine mt-5 flex w-full items-center justify-center gap-2 px-5 py-3 text-sm font-semibold"
              >
                Continue
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 8h9.2M8.8 4.2 12.6 8l-3.8 3.8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <p className="mt-3 text-center text-[10px] text-wine-500">
                {formatDay(new Date())} · one note a day
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
