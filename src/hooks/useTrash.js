import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'agenda-trash'
const DAY_MS = 24 * 60 * 60 * 1000

export const TRASH_DAYS = 7
const TTL_MS = TRASH_DAYS * DAY_MS

function makeId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `trash-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function isValid(entry) {
  return (
    entry &&
    typeof entry.id === 'string' &&
    (entry.kind === 'task' || entry.kind === 'note') &&
    entry.item &&
    typeof entry.item.id === 'string' &&
    typeof entry.deletedAt === 'string' &&
    Date.now() - new Date(entry.deletedAt).getTime() < TTL_MS
  )
}

function loadEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isValid)
  } catch {
    return []
  }
}

export function trashDaysLeft(deletedAt) {
  const elapsed = Date.now() - new Date(deletedAt).getTime()
  return Math.max(0, Math.ceil((TTL_MS - elapsed) / DAY_MS))
}

export function useTrash() {
  const [entries, setEntries] = useState(loadEntries)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
    } catch {
      // keep working in memory if storage is unavailable
    }
  }, [entries])

  // Drop expired entries now and then once an hour while the app stays open.
  useEffect(() => {
    function purge() {
      setEntries((prev) => prev.filter(isValid))
    }
    purge()
    const interval = setInterval(purge, 60 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  const sendToTrash = useCallback((kind, item) => {
    if (!item || typeof item.id !== 'string') return
    const title =
      item.title || (item.body ? item.body.slice(0, 60) : '') || 'Untitled'
    const entry = {
      id: makeId(),
      kind,
      title,
      item,
      deletedAt: new Date().toISOString(),
    }
    setEntries((prev) => [
      entry,
      ...prev.filter((e) => !(e.kind === kind && e.item.id === item.id)),
    ])
  }, [])

  const removeEntry = useCallback((id) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id))
  }, [])

  const emptyTrash = useCallback(() => setEntries([]), [])

  return { entries, sendToTrash, removeEntry, emptyTrash }
}
