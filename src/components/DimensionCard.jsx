import { useEffect, useRef, useState } from 'react'
import PixelHead from './PixelHead'

// A short card that covers the hop between the main app and Study Hub: it
// lands like the top card of a deck, then swipes away to reveal the new page.
const HOLD_MS = 420
const EXIT_MS = 320

export default function DimensionCard({ subtitle = '', onDone }) {
  const [leaving, setLeaving] = useState(false)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const hold = reduced ? 160 : HOLD_MS
    const exit = reduced ? 120 : EXIT_MS
    const holdTimer = setTimeout(() => setLeaving(true), hold)
    const exitTimer = setTimeout(() => doneRef.current?.(), hold + exit)
    return () => {
      clearTimeout(holdTimer)
      clearTimeout(exitTimer)
    }
  }, [])

  return (
    <div
      className="dimension-stage"
      role="status"
      aria-live="polite"
      aria-label={subtitle || 'Switching pages'}
    >
      <div
        className={`dimension-card ${leaving ? 'dimension-card-leaving' : ''}`}
      >
        <div className="flex flex-col items-center px-6 text-center">
          <PixelHead size={64} />
          <p className="mt-5 font-pixel text-[15px] leading-relaxed tracking-[0.06em] text-cream-100 sm:text-[18px]">
            MY PEACE
          </p>
          {subtitle && (
            <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-cream-200/60">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
