import { useEffect, useRef, useState } from 'react'
import PixelHead from './PixelHead'
import { useBotName } from '../lib/profileContext'

const IDLE_COLLAPSE_MS = 3000

export default function FloatingStoiz({ onOpen, hidden = false }) {
  const botName = useBotName()
  const [input, setInput] = useState('')
  const [expanded, setExpanded] = useState(false)
  const inputRef = useRef(null)
  const timerRef = useRef(null)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  useEffect(() => {
    if (hidden) {
      clearTimeout(timerRef.current)
      setExpanded(false)
      setInput('')
    }
  }, [hidden])

  function scheduleCollapse() {
    clearTimeout(timerRef.current)
    if (input.trim()) return
    timerRef.current = setTimeout(() => {
      setExpanded(false)
      setInput('')
    }, IDLE_COLLAPSE_MS)
  }

  function expand(focus = false) {
    clearTimeout(timerRef.current)
    setExpanded(true)
    if (focus) {
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }

  function collapse() {
    clearTimeout(timerRef.current)
    setExpanded(false)
    setInput('')
    inputRef.current?.blur()
  }

  function submit(event) {
    event.preventDefault()
    const text = input.trim()
    if (!text) return
    onOpen(text)
    setInput('')
    setExpanded(false)
  }

  return (
    <div
      className={`fixed bottom-24 right-3 z-40 w-[17rem] max-w-[calc(100vw-1.5rem)] transition-all duration-300 md:right-6 md:w-[19rem] ${
        hidden
          ? 'pointer-events-none translate-y-3 opacity-0'
          : 'translate-y-0 opacity-100'
      }`}
      aria-hidden={hidden}
    >
      <button
        type="button"
        onClick={() => onOpen('')}
        aria-label={`Chat with ${botName}`}
        className="group relative mb-1 flex w-full justify-end pr-7 focus:outline-none"
      >
        <span
          aria-hidden="true"
          className="absolute bottom-1 right-9 h-3 w-14 rounded-full bg-wine-950/35 blur-md"
        />
        <span className="animate-head-bob relative drop-shadow-[0_16px_22px_rgba(58,0,12,0.55)] transition-transform duration-300 group-hover:-translate-y-1">
          <PixelHead size={64} bare />
        </span>
      </button>

      <form
        onSubmit={submit}
        onMouseEnter={() => expand(false)}
        onMouseLeave={scheduleCollapse}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            scheduleCollapse()
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') collapse()
        }}
        className={`glass relative ml-auto flex h-12 items-center overflow-hidden rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.22,0.9,0.3,1)] ${
          expanded
            ? 'w-[17rem] max-w-[calc(100vw-1.5rem)] md:w-[19rem]'
            : 'w-[7.5rem]'
        }`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 flex items-center gap-2 pl-4 text-[12px] font-medium text-wine-700 transition-all duration-300 ${
            expanded ? '-translate-x-2 opacity-0' : 'translate-x-0 opacity-100'
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-wine-500 shadow-[0_0_0_3px_rgba(117,22,46,0.12)]" />
          Ask {botName}
        </span>

        <div
          className={`flex min-w-0 flex-1 items-center gap-2 pl-4 pr-1.5 transition-opacity duration-300 ${
            expanded
              ? 'opacity-100 delay-150'
              : 'pointer-events-none opacity-0'
          }`}
        >
          <input
            ref={inputRef}
            value={input}
            onChange={(event) => {
              setInput(event.target.value)
              clearTimeout(timerRef.current)
            }}
            tabIndex={expanded ? 0 : -1}
            placeholder={`Ask ${botName} anything…`}
            aria-label={`Ask ${botName}, your agenda keeper`}
            className="min-w-0 flex-1 bg-transparent text-[13px] text-wine-900 placeholder:text-wine-500/70 focus:outline-none"
          />
          <button
            type="submit"
            aria-label={`Send to ${botName}`}
            disabled={!input.trim()}
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-wine-600 to-wine-800 text-cream-100 shadow-[0_10px_18px_-10px_rgba(58,0,12,0.9)] transition-all hover:-translate-y-0.5 disabled:opacity-50"
          >
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
              <path
                d="M8 13V3M4 7l4-4 4 4"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        {!expanded && (
          <button
            type="button"
            onClick={() => expand(true)}
            onFocus={() => expand(true)}
            aria-label={`Open the ${botName} input`}
            className="absolute inset-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50"
          />
        )}
      </form>
    </div>
  )
}
