import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'agenda-notes'

const COLORS = ['cream', 'blush', 'husk', 'rose']

function makeId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `note-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function loadNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (note) => note && typeof note.id === 'string' && typeof note.body === 'string'
    )
  } catch {
    return []
  }
}

export function useNotes() {
  const [notes, setNotes] = useState(loadNotes)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
    } catch {
      // keep working in memory if storage is unavailable
    }
  }, [notes])

  const addNote = useCallback(({ title = '', body, color = 'cream' }) => {
    const note = {
      id: makeId(),
      title: title.trim(),
      body: body.trim(),
      color: COLORS.includes(color) ? color : 'cream',
      pinned: false,
      createdAt: new Date().toISOString(),
      updatedAt: null,
    }
    setNotes((prev) => [note, ...prev])
    return note
  }, [])

  const updateNote = useCallback((id, updates) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id
          ? { ...note, ...updates, updatedAt: new Date().toISOString() }
          : note
      )
    )
  }, [])

  const deleteNote = useCallback((id) => {
    setNotes((prev) => prev.filter((note) => note.id !== id))
  }, [])

  const togglePin = useCallback((id) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id ? { ...note, pinned: !note.pinned } : note
      )
    )
  }, [])

  const setNoteArchived = useCallback((id, archived) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id
          ? {
              ...note,
              archived,
              archivedAt: archived ? new Date().toISOString() : null,
              updatedAt: new Date().toISOString(),
            }
          : note
      )
    )
  }, [])

  const restoreNote = useCallback((note) => {
    if (!note || typeof note.id !== 'string') return
    setNotes((prev) =>
      prev.some((entry) => entry.id === note.id) ? prev : [note, ...prev]
    )
  }, [])

  return {
    notes,
    addNote,
    updateNote,
    deleteNote,
    togglePin,
    setNoteArchived,
    restoreNote,
    COLORS,
  }
}
