import { useState, useEffect, useCallback } from 'react'
import { timeToMinutes } from '../lib/time'

const STORAGE_KEY = 'agenda-tasks'
const RECUR_INTERVALS = ['daily', 'weekly', 'monthly', 'yearly']
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2, none: 3 }

// Format a Date as a local YYYY-MM-DD key (never use toISOString: it shifts by timezone)
export function toDateKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

// Parse a YYYY-MM-DD key as a local date (new Date('2026-01-01') would parse as UTC)
export function parseDateKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function todayStr() {
  return toDateKey(new Date())
}

export function isOverdue(task) {
  return !task.completed && Boolean(task.dueDate) && task.dueDate < todayStr()
}

export function sortTasks(a, b) {
  if (a.completed !== b.completed) return a.completed ? 1 : -1
  const aDue = a.dueDate ?? '9999-12-31'
  const bDue = b.dueDate ?? '9999-12-31'
  if (aDue !== bDue) return aDue < bDue ? -1 : 1
  // Inside a day, timed tasks run in clock order and untimed ones follow.
  const aTime = timeToMinutes(a.startTime)
  const bTime = timeToMinutes(b.startTime)
  if (aTime !== bTime) {
    if (aTime === null) return 1
    if (bTime === null) return -1
    return aTime - bTime
  }
  const aPriority = PRIORITY_ORDER[a.priority] ?? 3
  const bPriority = PRIORITY_ORDER[b.priority] ?? 3
  if (aPriority !== bPriority) return aPriority - bPriority
  return String(a.createdAt ?? '').localeCompare(String(b.createdAt ?? ''))
}

// Advance one year without letting Feb 29 spill into March in common years.
function addYear(date) {
  const next = new Date(date)
  const month = next.getMonth()
  next.setFullYear(next.getFullYear() + 1)
  if (next.getMonth() !== month) next.setDate(0)
  return next
}

// When a recurring task is completed, schedule the next occurrence on or after today
function nextDueDate(dueDate, interval) {
  const today = parseDateKey(todayStr())
  const next = dueDate ? parseDateKey(dueDate) : new Date(today)
  do {
    if (interval === 'daily') next.setDate(next.getDate() + 1)
    else if (interval === 'weekly') next.setDate(next.getDate() + 7)
    else if (interval === 'yearly') next.setTime(addYear(next).getTime())
    else next.setMonth(next.getMonth() + 1)
  } while (next < today)
  return toDateKey(next)
}

function makeId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

// Yearly entries are birthdays and anniversaries: they come back every year
// even if the day passed unnoticed, so the old occurrence checks itself off
// and the next year's copy is scheduled automatically.
function completePastYearly(list) {
  const today = todayStr()
  let changed = false
  const next = []
  for (const task of list) {
    if (
      task &&
      !task.completed &&
      !task.archived &&
      task.recurrence === 'yearly' &&
      task.dueDate &&
      task.dueDate < today
    ) {
      changed = true
      const now = new Date().toISOString()
      next.push({
        ...task,
        completed: true,
        completedAt: now,
        missed: false,
        missedAt: null,
      })
      next.push({
        ...task,
        id: makeId(),
        completed: false,
        completedAt: null,
        missed: false,
        missedAt: null,
        createdAt: now,
        dueDate: nextDueDate(task.dueDate, 'yearly'),
      })
    } else {
      next.push(task)
    }
  }
  return changed ? next : list
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (t) => t && typeof t.id === 'string' && typeof t.title === 'string'
    )
  } catch {
    return []
  }
}

export function useTasks() {
  const [tasks, setTasks] = useState(() =>
    completePastYearly(loadTasks())
  )

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
    } catch {
      // storage might be full or disabled; the app still works in-memory
    }
  }, [tasks])

  // Catch a yearly day passing while the app stays open (midnight rollover)
  // or when the tab wakes up the next morning.
  useEffect(() => {
    function sweep() {
      setTasks((prev) => completePastYearly(prev))
    }
    const interval = window.setInterval(sweep, 60 * 1000)
    window.addEventListener('focus', sweep)
    document.addEventListener('visibilitychange', sweep)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('focus', sweep)
      document.removeEventListener('visibilitychange', sweep)
    }
  }, [])

  const addTask = useCallback((task) => {
    setTasks((prev) => [
      ...prev,
      {
        id: makeId(),
        title: task.title,
        notes: task.notes || '',
        dueDate: task.dueDate || null,
        startTime: task.startTime || null,
        endTime: task.endTime || null,
        priority: task.priority || 'none',
        recurrence: RECUR_INTERVALS.includes(task.recurrence)
          ? task.recurrence
          : 'none',
        completed: false,
        completedAt: null,
        createdAt: new Date().toISOString(),
      },
    ])
  }, [])

  const updateTask = useCallback((id, updates) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)))
  }, [])

  const toggleTask = useCallback((id) => {
    setTasks((prev) => {
      const task = prev.find((t) => t.id === id)
      if (!task) return prev

      // Completing a recurring task keeps the finished occurrence as history
      // and adds a fresh copy on the next due date.
      if (!task.completed && task.recurrence !== 'none') {
        const done = {
          ...task,
          completed: true,
          completedAt: new Date().toISOString(),
          missed: false,
          missedAt: null,
        }
        const next = {
          ...task,
          id: makeId(),
          completed: false,
          completedAt: null,
          missed: false,
          missedAt: null,
          createdAt: new Date().toISOString(),
          dueDate: nextDueDate(task.dueDate, task.recurrence),
        }
        return [...prev.map((t) => (t.id === id ? done : t)), next]
      }

      return prev.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: !t.completed,
              completedAt: !t.completed ? new Date().toISOString() : null,
              missed: false,
              missedAt: null,
            }
          : t
      )
    })
  }, [])

  // Close an overdue task without pretending it was finished: it stays in
  // history crossed out, and unchecking it brings it back.
  const markMissed = useCallback((id) => {
    setTasks((prev) => {
      const task = prev.find((t) => t.id === id)
      if (!task || task.completed) return prev
      const now = new Date().toISOString()
      const missed = {
        ...task,
        completed: true,
        missed: true,
        completedAt: now,
        missedAt: now,
      }
      if (task.recurrence !== 'none') {
        const next = {
          ...task,
          id: makeId(),
          completed: false,
          completedAt: null,
          missed: false,
          missedAt: null,
          createdAt: now,
          dueDate: nextDueDate(task.dueDate, task.recurrence),
        }
        return [...prev.map((t) => (t.id === id ? missed : t)), next]
      }
      return prev.map((t) => (t.id === id ? missed : t))
    })
  }, [])

  const deleteTask = useCallback((id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const restoreTask = useCallback((task) => {
    if (!task || typeof task.id !== 'string') return
    setTasks((prev) => (prev.some((t) => t.id === task.id) ? prev : [...prev, task]))
  }, [])

  const setTaskArchived = useCallback((id, archived) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, archived, archivedAt: archived ? new Date().toISOString() : null }
          : t
      )
    )
  }, [])

  const clearCompleted = useCallback(() => {
    setTasks((prev) => prev.filter((t) => !t.completed))
  }, [])

  return {
    tasks,
    addTask,
    updateTask,
    toggleTask,
    markMissed,
    deleteTask,
    restoreTask,
    setTaskArchived,
    clearCompleted,
  }
}

export { RECUR_INTERVALS }
