import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'agenda-focus'

function makeId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `focus-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function loadSessions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (session) =>
        session &&
        typeof session.id === 'string' &&
        typeof session.minutes === 'number' &&
        typeof session.endedAt === 'string'
    )
  } catch {
    return []
  }
}

export function isSameDay(iso, dayKey) {
  const date = new Date(iso)
  const local = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(date.getDate()).padStart(2, '0')}`
  return local === dayKey
}

export function useFocusSessions() {
  const [sessions, setSessions] = useState(loadSessions)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions))
    } catch {
      // keep working in memory if storage is unavailable
    }
  }, [sessions])

  const addSession = useCallback(
    ({
      minutes,
      taskId = null,
      taskTitle = '',
      subjectId = null,
      subjectName = '',
    }) => {
      if (!minutes || minutes <= 0) return
      setSessions((prev) => [
        {
          id: makeId(),
          minutes: Math.round(minutes * 100) / 100,
          taskId,
          taskTitle,
          ...(typeof subjectId === 'string' && subjectId
            ? { subjectId }
            : {}),
          ...(typeof subjectName === 'string' && subjectName
            ? { subjectName }
            : {}),
          endedAt: new Date().toISOString(),
        },
        ...prev,
      ])
    },
    []
  )

  const clearSessions = useCallback(() => setSessions([]), [])

  return { sessions, addSession, clearSessions }
}
