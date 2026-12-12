import { useEffect, useState } from 'react'
import PixelHead from './PixelHead'

export default function TopBar({ onHome, onKeep, keepCount = 0 }) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 20000)
    return () => clearInterval(id)
  }, [])

  return (
    <header className="mb-6 flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={onHome}
        className="group flex items-center gap-2.5 text-left"
        aria-label="Go to home"
      >
        <PixelHead size={34} />
        <span className="font-pixel text-[12px] leading-[1.6] tracking-tight text-cream-100 transition-colors group-hover:text-cream-50 sm:text-[15px]">
          MY PEACE
        </span>
      </button>

      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="font-serif text-lg font-semibold leading-none tabular-nums text-cream-100 sm:text-xl">
            {now.toLocaleTimeString(undefined, {
              hour: 'numeric',
              minute: '2-digit',
            })}
          </p>
          <p className="mt-1 hidden text-[9px] font-semibold uppercase tracking-[0.18em] text-cream-200/60 sm:block">
            {now.toLocaleDateString(undefined, {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
            })}
          </p>
        </div>

        <button
          type="button"
          onClick={onKeep}
          aria-label="Archive and trash"
          title="Archive and trash"
          className="relative flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-cream-100 backdrop-blur-md transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-cream-200/60 sm:h-10 sm:w-10"
        >
          <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
            <path
              d="M1.5 4.5h13v2h-13v-2zM2.5 6.5v6a1 1 0 001 1h9a1 1 0 001-1v-6"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path
              d="M6 9h4"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </svg>
          {keepCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-cream-100 px-1 text-[9px] font-bold leading-none text-wine-800">
              {keepCount}
            </span>
          )}
        </button>
      </div>
    </header>
  )
}
