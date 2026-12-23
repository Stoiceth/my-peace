import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const TIME_FORMAT = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
})

const MOVE_EVENTS = ['pointermove', 'mousemove']
const BLOCKING_EVENTS = [
  'pointerdown',
  'mousedown',
  'keydown',
  'wheel',
  'touchstart',
  'click',
]

function clockParts(date) {
  const parts = TIME_FORMAT.formatToParts(date)
  const main = parts
    .filter((part) => part.type !== 'dayPeriod')
    .map((part) => part.value)
    .join('')
    .trim()
  const period =
    parts.find((part) => part.type === 'dayPeriod')?.value ?? ''
  return { main, period }
}

// Full-screen clock shown after the idle timeout. The waking event is caught
// on the window capture phase and stopped, so a click or key wakes the app
// without also pressing whatever button happened to be underneath.
export default function IdleClock({ active, onWake }) {
  const [now, setNow] = useState(() => new Date())
  const overlayRef = useRef(null)
  const onWakeRef = useRef(onWake)
  onWakeRef.current = onWake

  useEffect(() => {
    if (!active) return undefined
    setNow(new Date())
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [active])

  useEffect(() => {
    if (!active) return undefined
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => {
      overlayRef.current?.focus({ preventScroll: true })
    }, 40)

    function wakeFromMove() {
      onWakeRef.current?.()
    }

    function wakeFromAction(event) {
      if (event.cancelable) event.preventDefault()
      event.stopPropagation()
      onWakeRef.current?.()
    }

    MOVE_EVENTS.forEach((name) =>
      window.addEventListener(name, wakeFromMove, {
        capture: true,
        passive: true,
      })
    )
    BLOCKING_EVENTS.forEach((name) =>
      window.addEventListener(name, wakeFromAction, {
        capture: true,
        passive: false,
      })
    )

    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = previousOverflow
      MOVE_EVENTS.forEach((name) =>
        window.removeEventListener(name, wakeFromMove, { capture: true })
      )
      BLOCKING_EVENTS.forEach((name) =>
        window.removeEventListener(name, wakeFromAction, { capture: true })
      )
      if (previousFocus && document.contains(previousFocus)) {
        previousFocus.focus({ preventScroll: true })
      }
    }
  }, [active])

  if (!active) return null

  const { main, period } = clockParts(now)
  const seconds = String(now.getSeconds()).padStart(2, '0')
  const date = now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
  const longTime = main.length > 4

  return createPortal(
    <div
      ref={overlayRef}
      data-idle-clock="true"
      role="dialog"
      aria-modal="true"
      aria-label="Big clock"
      tabIndex={-1}
      className="idle-clock animate-fade-in fixed inset-0 z-[120] flex select-none flex-col items-center justify-center overflow-hidden px-5 text-center text-cream-100 focus:outline-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <span className="absolute -left-28 top-[-12%] h-80 w-80 rounded-full bg-wine-500/40 blur-[120px] sm:h-[28rem] sm:w-[28rem]" />
        <span className="absolute -right-24 bottom-[-14%] h-96 w-96 rounded-full bg-cream-300/10 blur-[130px] sm:h-[30rem] sm:w-[30rem]" />
        <span className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-wine-400/15 blur-[100px] sm:h-96 sm:w-96" />
      </div>

      {/* Anchored to the exact viewport center: the big time itself is the
          centered box, with the date, wake hint and AM/PM flanking around it. */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <p
          data-idle-clock-date="true"
          className="absolute bottom-full left-1/2 mb-5 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.22em] text-cream-200/70 sm:mb-8 sm:text-xs sm:tracking-[0.4em]"
        >
          {date}
        </p>

        <div className="flex items-baseline justify-center whitespace-nowrap">
          {/* Mirrored width-only copy keeps the big time centered while the
              real AM/PM + seconds sit to its right. */}
          <div
            aria-hidden="true"
            className="invisible hidden items-baseline gap-1 lg:ml-2 lg:flex lg:gap-1.5"
          >
            {period && (
              <span className="idle-clock-period font-serif font-semibold uppercase tracking-[0.12em]">
                {period}
              </span>
            )}
            <span className="idle-clock-seconds font-serif font-semibold leading-none tabular-nums">
              :{seconds}
            </span>
          </div>

          <time
            data-idle-clock-time="true"
            dateTime={now.toTimeString().slice(0, 8)}
            className={`idle-clock-time font-serif font-semibold leading-none tracking-[-0.03em] text-cream-100 [text-shadow:0_28px_80px_rgba(0,0,0,0.45)] ${
              longTime ? 'idle-clock-time--long' : ''
            }`}
          >
            {main}
          </time>

          <div className="absolute left-1/2 top-full mt-3 flex -translate-x-1/2 items-baseline gap-1 whitespace-nowrap lg:static lg:left-auto lg:top-auto lg:mt-0 lg:ml-2 lg:translate-x-0 lg:gap-1.5">
            {period && (
              <span
                data-idle-clock-period="true"
                className="idle-clock-period font-serif font-semibold uppercase tracking-[0.12em] text-cream-200/70"
              >
                {period}
              </span>
            )}
            <span
              data-idle-clock-seconds="true"
              className="idle-clock-seconds font-serif font-semibold leading-none tabular-nums text-cream-200/50"
            >
              :{seconds}
            </span>
          </div>
        </div>

        <div className="absolute left-1/2 top-full mt-[calc(2rem+7vw)] w-[min(88vw,40rem)] -translate-x-1/2 lg:mt-12">
          <div className="flex flex-col items-center gap-2">
            <span
              aria-hidden="true"
              className="h-px w-16 bg-gradient-to-r from-transparent via-cream-200/40 to-transparent sm:w-24"
            />
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-cream-200/55 sm:text-[11px] sm:tracking-[0.3em]">
              Move, click or press any key to return
            </p>
          </div>
        </div>
      </div>

      <p className="idle-clock-brand absolute bottom-5 left-1/2 -translate-x-1/2 font-pixel text-[9px] tracking-[0.08em] text-cream-200/35 sm:bottom-7 sm:text-[10px]">
        MY PEACE
      </p>
    </div>,
    document.body
  )
}
