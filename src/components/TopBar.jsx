import { useEffect, useState } from 'react'
import PixelHead from './PixelHead'
import { useBotName } from '../lib/profileContext'

export default function TopBar({
  onHome,
  onKeep,
  keepCount = 0,
  stoizHidden = false,
  onToggleStoiz,
  glass = true,
  onToggleGlass,
  syncStatus = 'off',
  onSync,
}) {
  const botName = useBotName()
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

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden text-right sm:block">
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
          onClick={onSync}
          aria-label="Cloud sync"
          title="Cloud sync"
          className="relative flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-cream-100 backdrop-blur-md transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-cream-200/60 sm:h-10 sm:w-10"
        >
          <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M4.8 12.5h6.4a2.6 2.6 0 0 0 .3-5.18 3.9 3.9 0 0 0-7.5-1.1A3 3 0 0 0 4.8 12.5Z"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
          </svg>
          <span
            aria-hidden="true"
            className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-[#4b0d1c] ${
              {
                off: 'bg-wine-300/40',
                loading: 'bg-cream-200/60',
                signedout: 'bg-cream-200/80',
                syncing: 'animate-pulse bg-amber-300',
                error: 'bg-red-400',
                synced: 'bg-emerald-400',
              }[syncStatus] ?? 'bg-cream-200/70'
            }`}
          />
        </button>

        <button
          type="button"
          onClick={onToggleGlass}
          aria-label={glass ? 'Turn off the glass effect' : 'Turn on the glass effect'}
          aria-pressed={glass}
          title={glass ? 'Turn off the glass effect' : 'Turn on the glass effect'}
          className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border backdrop-blur-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cream-200/60 sm:h-10 sm:w-10 ${
            glass
              ? 'border-white/25 bg-white/10 text-cream-100 hover:bg-white/20'
              : 'border-cream-200/25 bg-cream-100/20 text-cream-100 hover:bg-cream-100/30'
          }`}
        >
          <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M8 1.8 3.4 8.1a5.4 5.4 0 1 0 9.2 0L8 1.8Z"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinejoin="round"
              opacity={glass ? 1 : 0.55}
            />
            {glass && (
              <path
                d="M5.6 9.2c.3 1.2 1.2 2 2.3 2.3"
                stroke="currentColor"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>

        <button
          type="button"
          onClick={onToggleStoiz}
          aria-label={`${stoizHidden ? 'Show' : 'Hide'} ${botName}`}
          aria-pressed={stoizHidden}
          title={`${stoizHidden ? 'Show' : 'Hide'} ${botName}`}
          className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border backdrop-blur-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cream-200/60 sm:h-10 sm:w-10 ${
            stoizHidden
              ? 'border-cream-200/25 bg-cream-100/20 text-cream-100 hover:bg-cream-100/30'
              : 'border-white/25 bg-white/10 text-cream-100 hover:bg-white/20'
          }`}
        >
          {stoizHidden ? (
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M1.5 8S4 3.7 8 3.7 14.5 8 14.5 8 12 12.3 8 12.3 1.5 8 1.5 8Z"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <circle cx="8" cy="8" r="2.1" stroke="currentColor" strokeWidth="1.3" />
            </svg>
          ) : (
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M6.3 3.9A7.2 7.2 0 0 1 8 3.7c4 0 6.5 4.3 6.5 4.3a12.8 12.8 0 0 1-2.4 2.9M9.8 12.1c-.6.15-1.2.2-1.8.2-4 0-6.5-4.3-6.5-4.3a12.9 12.9 0 0 1 3.3-3.5"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M2.4 13.6 13.6 2.4"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>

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
