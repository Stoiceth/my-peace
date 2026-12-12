import { useState } from 'react'
import PixelHead from './PixelHead'

export default function FloatingStoiz({ onOpen, hidden = false }) {
  const [input, setInput] = useState('')

  function submit(event) {
    event.preventDefault()
    const text = input.trim()
    onOpen(text)
    setInput('')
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
        aria-label="Chat with Stoiz"
        className="group relative mb-1 flex w-full justify-end pr-7 focus:outline-none"
      >
        <span
          aria-hidden="true"
          className="absolute bottom-1 right-9 h-3 w-14 rounded-full bg-wine-950/35 blur-md"
        />
        <span className="animate-head-bob relative drop-shadow-[0_16px_22px_rgba(58,0,12,0.55)] transition-transform duration-300 group-hover:-translate-y-1">
          <PixelHead size={64} />
        </span>
      </button>

      <form
        onSubmit={submit}
        className="glass flex items-center gap-2 rounded-full py-1.5 pl-4 pr-1.5"
      >
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask Stoiz anything…"
          aria-label="Ask Stoiz, your agenda keeper"
          className="min-w-0 flex-1 bg-transparent text-[13px] text-wine-900 placeholder:text-wine-500/70 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Send to Stoiz"
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-wine-600 to-wine-800 text-cream-100 shadow-[0_10px_18px_-10px_rgba(58,0,12,0.9)] transition-transform hover:-translate-y-0.5"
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
      </form>
    </div>
  )
}
