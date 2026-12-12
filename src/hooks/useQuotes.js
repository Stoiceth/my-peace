import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'agenda-quotes'
const HIDDEN_KEY = 'agenda-quotes-hidden'

export const DEFAULT_QUOTES = [
  { id: 'q1', text: 'Small steps still move the whole day.', author: 'Stoiz' },
  { id: 'q2', text: 'Do it gently, but do it.', author: 'Stoiz' },
  {
    id: 'q3',
    text: 'You do not have to finish today. You only have to begin.',
    author: 'Stoiz',
  },
  { id: 'q4', text: 'Padayon lang.', author: 'Bisaya' },
  { id: 'q5', text: 'Kaya mo ’yan.', author: 'Tagalog' },
  { id: 'q6', text: 'The work will wait. The people matter more.', author: 'Stoiz' },
  { id: 'q7', text: 'One page at a time is still a book.', author: 'Stoiz' },
]

function loadList(key) {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function useQuotes() {
  const [own, setOwn] = useState(() => loadList(STORAGE_KEY))
  const [hidden, setHidden] = useState(() => loadList(HIDDEN_KEY))

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(own))
    } catch {
      // ignore storage errors
    }
  }, [own])

  useEffect(() => {
    try {
      localStorage.setItem(HIDDEN_KEY, JSON.stringify(hidden))
    } catch {
      // ignore storage errors
    }
  }, [hidden])

  const addQuote = useCallback((text) => {
    const clean = text.trim()
    if (!clean) return
    setOwn((prev) => [
      ...prev,
      { id: `q-${Date.now()}`, text: clean, author: 'Mine', own: true },
    ])
  }, [])

  const removeQuote = useCallback((id) => {
    if (DEFAULT_QUOTES.some((quote) => quote.id === id)) {
      setHidden((prev) => (prev.includes(id) ? prev : [...prev, id]))
    } else {
      setOwn((prev) => prev.filter((quote) => quote.id !== id))
    }
  }, [])

  const resetQuotes = useCallback(() => setHidden([]), [])

  const quotes = [
    ...DEFAULT_QUOTES.filter((quote) => !hidden.includes(quote.id)),
    ...own,
  ]

  return {
    quotes,
    addQuote,
    removeQuote,
    resetQuotes,
    hiddenCount: hidden.length,
  }
}
