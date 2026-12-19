import { useEffect, useRef, useState } from 'react'
import PixelHead from './PixelHead'

const MIN_MS = 1500
const EXIT_MS = 700

export default function BootScreen({
  onDone,
  minMs = MIN_MS,
  exitMs = EXIT_MS,
  subtitle = 'settling into stillness',
  hint = 'tap to skip',
  quick = false,
}) {
  const [leaving, setLeaving] = useState(false)
  const doneRef = useRef(onDone)
  const leaveRef = useRef(null)
  const startedRef = useRef(false)

  doneRef.current = onDone

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const min = reduced ? 400 : minMs
    const exit = reduced ? 200 : exitMs
    const start =
      typeof performance !== 'undefined' ? performance.now() : Date.now()
    let holdTimer
    let exitTimer
    let cancelled = false

    function leave() {
      if (cancelled || startedRef.current) return
      startedRef.current = true
      setLeaving(true)
      exitTimer = setTimeout(() => {
        if (!cancelled) doneRef.current?.()
      }, exit)
    }

    leaveRef.current = leave

    function ready() {
      const wait = Math.max(
        0,
        min -
          ((typeof performance !== 'undefined' ? performance.now() : Date.now()) -
            start)
      )
      holdTimer = setTimeout(leave, wait)
    }

    // Wait briefly for the pixel font so the wordmark never pops in mid-animation.
    let fontTimer
    if (document.fonts?.ready) {
      Promise.race([
        document.fonts.ready.catch(() => {}),
        new Promise((resolve) => {
          fontTimer = setTimeout(resolve, 800)
        }),
      ]).then(ready)
    } else {
      ready()
    }

    return () => {
      cancelled = true
      clearTimeout(holdTimer)
      clearTimeout(exitTimer)
      clearTimeout(fontTimer)
      leaveRef.current = null
    }
  }, [])

  return (
    <div
      className={`boot-screen ${quick ? 'boot-quick' : ''} ${
        leaving ? 'boot-leaving' : ''
      }`}
      role="status"
      aria-live="polite"
      aria-label="Opening My Peace"
      onClick={() => leaveRef.current?.()}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <span className="absolute -left-28 top-[-12%] h-80 w-80 rounded-full bg-wine-500/40 blur-[120px]" />
        <span className="absolute -right-24 bottom-[-14%] h-96 w-96 rounded-full bg-cream-300/15 blur-[130px]" />
        <span className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-wine-400/20 blur-[90px]" />
        <span className="boot-sheen absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-cream-100/10 to-transparent" />
      </div>

      <div className="boot-mark relative flex flex-col items-center px-6">
        <div className="relative mb-7 flex h-24 w-24 items-center justify-center">
          <span className="boot-ring absolute inset-0 rounded-full border border-cream-200/30" />
          <span className="boot-ring boot-ring-late absolute inset-0 rounded-full border border-cream-200/20" />
          <PixelHead size={82} className="boot-head relative" />
          <span
            aria-hidden="true"
            className="absolute bottom-[-10px] h-2.5 w-16 rounded-full bg-wine-950/60 blur-md"
          />
        </div>

        <p className="boot-word font-pixel text-[17px] leading-relaxed tracking-[0.06em] text-cream-100 sm:text-[22px]">
          MY PEACE
        </p>
        <p className="boot-sub mt-4 text-[10px] font-semibold uppercase tracking-[0.34em] text-cream-200/60">
          {subtitle}
        </p>

        <div className="boot-track mt-7 h-[3px] w-44 overflow-hidden rounded-full bg-cream-100/10">
          <span className="boot-fill block h-full w-full origin-left rounded-full bg-gradient-to-r from-cream-300/40 via-cream-100 to-cream-300/40" />
        </div>
      </div>

      {hint && (
        <p className="boot-hint absolute bottom-7 text-[9px] font-semibold uppercase tracking-[0.3em] text-cream-200/35">
          {hint}
        </p>
      )}
    </div>
  )
}
