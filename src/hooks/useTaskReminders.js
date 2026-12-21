import { useCallback, useEffect, useRef, useState } from 'react'
import { parseDateKey, toDateKey } from './useTasks'

export const REMINDER_STORAGE_KEY = 'agenda-reminders'
export const REMINDER_LOG_KEY = 'agenda-reminder-log'

const CHECK_INTERVAL_MS = 15000
const MAX_SENT_ENTRIES = 400

export const DEFAULT_REMINDER_SETTINGS = {
  version: 1,
  enabled: false,
  before: { enabled: true, time: '20:00' },
  due: { enabled: true, time: '08:00' },
}

export function isValidReminderTime(value) {
  return (
    typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
  )
}

function minutesOf(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function shiftDateKey(key, offset) {
  const date = parseDateKey(key)
  date.setDate(date.getDate() + offset)
  return toDateKey(date)
}

function normalizeSettings(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const before = source.before && typeof source.before === 'object' ? source.before : {}
  const due = source.due && typeof source.due === 'object' ? source.due : {}
  return {
    version: 1,
    enabled: source.enabled === true,
    before: {
      enabled: before.enabled !== false,
      time: isValidReminderTime(before.time)
        ? before.time
        : DEFAULT_REMINDER_SETTINGS.before.time,
    },
    due: {
      enabled: due.enabled !== false,
      time: isValidReminderTime(due.time)
        ? due.time
        : DEFAULT_REMINDER_SETTINGS.due.time,
    },
  }
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(REMINDER_STORAGE_KEY)
    if (!raw) return normalizeSettings(DEFAULT_REMINDER_SETTINGS)
    return normalizeSettings(JSON.parse(raw))
  } catch {
    return normalizeSettings(DEFAULT_REMINDER_SETTINGS)
  }
}

function loadSent() {
  try {
    const raw = localStorage.getItem(REMINDER_LOG_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (
      parsed &&
      typeof parsed === 'object' &&
      parsed.sent &&
      typeof parsed.sent === 'object' &&
      !Array.isArray(parsed.sent)
    ) {
      return parsed.sent
    }
  } catch {
    // ignore a broken log and start fresh
  }
  return {}
}

function saveSent(sent) {
  try {
    localStorage.setItem(
      REMINDER_LOG_KEY,
      JSON.stringify({ version: 1, sent })
    )
  } catch {
    // keep working in memory if storage is unavailable
  }
}

function hasKey(map, key) {
  return Object.prototype.hasOwnProperty.call(map, key)
}

function readPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported'
  }
  return window.Notification.permission || 'default'
}

function titleList(tasks, limit = 3) {
  const titles = tasks.slice(0, limit).map((task) => task.title)
  const rest = tasks.length - titles.length
  return `${titles.join(' \u00b7 ')}${rest > 0 ? ` +${rest} more` : ''}`
}

export function reminderNotification(kind, tasks) {
  const count = tasks.length
  const when = kind === 'due' ? 'due today' : 'due tomorrow'
  const title =
    count === 1
      ? `Due ${kind === 'due' ? 'today' : 'tomorrow'}`
      : `${count} tasks ${when}`
  const body =
    count === 1
      ? `${tasks[0].title} is ${when}.`
      : `${titleList(tasks)}.`
  return { title, body }
}

// Reminder times are day-level: "day before" fires on the evening before the
// due date, and "due day" fires on the due date itself. Both catch up if the
// app opens after the chosen time, but only while that reminder is still
// current (the due date has not passed).
export function collectDueReminders(
  tasks,
  sent,
  settings,
  now = new Date()
) {
  if (!settings?.enabled) return { groups: [], keys: [] }
  const today = toDateKey(now)
  const tomorrow = shiftDateKey(today, 1)
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const dueTasks = []
  const beforeTasks = []
  const keys = []

  tasks.forEach((task) => {
    if (!task || task.completed || task.archived || !task.dueDate) return

    if (
      task.dueDate === today &&
      settings.due.enabled &&
      isValidReminderTime(settings.due.time) &&
      nowMinutes >= minutesOf(settings.due.time)
    ) {
      const key = `${task.id}|due|${task.dueDate}`
      if (!hasKey(sent, key)) {
        dueTasks.push(task)
        keys.push(key)
      }
      return
    }

    if (
      task.dueDate === tomorrow &&
      settings.before.enabled &&
      isValidReminderTime(settings.before.time) &&
      nowMinutes >= minutesOf(settings.before.time)
    ) {
      const key = `${task.id}|before|${task.dueDate}`
      if (!hasKey(sent, key)) {
        beforeTasks.push(task)
        keys.push(key)
      }
    }
  })

  const groups = []
  if (dueTasks.length) {
    groups.push({ kind: 'due', date: today, tasks: dueTasks })
  }
  if (beforeTasks.length) {
    groups.push({ kind: 'before', date: tomorrow, tasks: beforeTasks })
  }
  return { groups, keys }
}

async function showOsNotification(title, options, onClick) {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false
  }
  if (window.Notification.permission !== 'granted') return false

  try {
    if ('serviceWorker' in navigator) {
      const registration = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((resolve) => {
          window.setTimeout(() => resolve(null), 1200)
        }),
      ])
      if (
        registration &&
        typeof registration.showNotification === 'function'
      ) {
        await registration.showNotification(title, options)
        return true
      }
    }
  } catch {
    // fall through to the constructor below
  }

  try {
    const notification = new window.Notification(title, options)
    if (notification && typeof notification.addEventListener === 'function') {
      notification.addEventListener('click', () => {
        window.focus()
        if (onClick) onClick()
        notification.close()
      })
    }
    return true
  } catch {
    return false
  }
}

function openAgendaFromNotification() {
  if (typeof window === 'undefined') return
  window.focus()
  window.location.hash = 'agenda'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

export function useTaskReminders({ tasks = [] } = {}) {
  const [settings, setSettings] = useState(loadSettings)
  const [permission, setPermission] = useState(readPermission)
  const [reminder, setReminder] = useState(null)
  const sentRef = useRef(null)
  if (sentRef.current === null) sentRef.current = loadSent()
  const tasksRef = useRef(tasks)
  tasksRef.current = tasks
  const settingsRef = useRef(settings)
  settingsRef.current = settings

  useEffect(() => {
    try {
      localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // keep working in memory if storage is unavailable
    }
  }, [settings])

  useEffect(() => {
    function refresh() {
      setPermission(readPermission())
    }
    refresh()
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  // Keep two open tabs in step so a reminder already handled in one is not
  // repeated by the other, and settings edits apply everywhere.
  useEffect(() => {
    function onStorage(event) {
      if (event.key === REMINDER_LOG_KEY) {
        sentRef.current = loadSent()
      } else if (event.key === REMINDER_STORAGE_KEY) {
        setSettings(loadSettings())
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const requestPermission = useCallback(async () => {
    const current = readPermission()
    if (current === 'unsupported' || current === 'granted' || current === 'denied') {
      setPermission(current)
      return current
    }
    try {
      const result = window.Notification.requestPermission()
      const next =
        result && typeof result.then === 'function' ? await result : readPermission()
      const settled = next || readPermission()
      setPermission(settled)
      return settled
    } catch {
      const next = readPermission()
      setPermission(next)
      return next
    }
  }, [])

  const setEnabled = useCallback((value) => {
    setSettings((prev) => normalizeSettings({ ...prev, enabled: Boolean(value) }))
  }, [])

  const enableReminders = useCallback(async () => {
    setEnabled(true)
    let result = readPermission()
    if (result === 'default') {
      result = await requestPermission()
    }
    return result
  }, [requestPermission, setEnabled])

  const disableReminders = useCallback(() => {
    setEnabled(false)
    setReminder(null)
  }, [setEnabled])

  const updateBefore = useCallback((patch) => {
    setSettings((prev) =>
      normalizeSettings({ ...prev, before: { ...prev.before, ...patch } })
    )
  }, [])

  const updateDue = useCallback((patch) => {
    setSettings((prev) =>
      normalizeSettings({ ...prev, due: { ...prev.due, ...patch } })
    )
  }, [])

  const sendReminderNotification = useCallback(async (kind, groupTasks) => {
    if (readPermission() !== 'granted') return false
    const { title, body } = reminderNotification(kind, groupTasks)
    const dateKey = groupTasks[0]?.dueDate || toDateKey(new Date())
    const options = {
      body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: `agenda-reminder-${kind}-${dateKey}`,
      data: { url: '/#agenda', kind },
    }
    return showOsNotification(title, options, openAgendaFromNotification)
  }, [])

  const checkReminders = useCallback(() => {
    const currentSettings = settingsRef.current
    if (!currentSettings.enabled) return
    const now = new Date()
    const { groups, keys } = collectDueReminders(
      tasksRef.current,
      sentRef.current,
      currentSettings,
      now
    )
    if (!groups.length) return

    const nextSent = { ...sentRef.current }
    keys.forEach((key) => {
      nextSent[key] = now.getTime()
    })
    const trimmed = Object.fromEntries(
      Object.entries(nextSent)
        .sort((a, b) => b[1] - a[1])
        .slice(0, MAX_SENT_ENTRIES)
    )
    sentRef.current = trimmed
    saveSent(trimmed)
    setReminder({ id: now.getTime(), groups })
    groups.forEach((group) => {
      sendReminderNotification(group.kind, group.tasks)
    })
  }, [sendReminderNotification])

  useEffect(() => {
    if (!settings.enabled) return undefined
    checkReminders()
    const interval = window.setInterval(checkReminders, CHECK_INTERVAL_MS)
    window.addEventListener('focus', checkReminders)
    document.addEventListener('visibilitychange', checkReminders)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('focus', checkReminders)
      document.removeEventListener('visibilitychange', checkReminders)
    }
  }, [settings, tasks, checkReminders])

  const testNotification = useCallback(async () => {
    if (readPermission() !== 'granted') {
      const next = await requestPermission()
      if (next !== 'granted') return false
    }
    return showOsNotification(
      'My Peace reminders are on',
      {
        body: "You'll get a gentle nudge the evening before and on the day a task is due.",
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        tag: 'agenda-reminder-test',
        data: { url: '/#agenda', kind: 'test' },
      },
      openAgendaFromNotification
    )
  }, [requestPermission])

  const dismissReminder = useCallback(() => {
    setReminder(null)
  }, [])

  const upcoming = []
  {
    const now = new Date()
    const today = toDateKey(now)
    tasks.forEach((task) => {
      if (!task || task.completed || task.archived || !task.dueDate) return
      if (task.dueDate < today) return

      if (settings.before.enabled && isValidReminderTime(settings.before.time)) {
        const beforeKey = shiftDateKey(task.dueDate, -1)
        if (beforeKey >= today) {
          const [hours, minutes] = settings.before.time.split(':').map(Number)
          const at = parseDateKey(beforeKey)
          at.setHours(hours, minutes, 0, 0)
          if (at.getTime() > now.getTime()) {
            upcoming.push({ task, kind: 'before', at: at.getTime() })
          }
        }
      }

      if (settings.due.enabled && isValidReminderTime(settings.due.time)) {
        const [hours, minutes] = settings.due.time.split(':').map(Number)
        const at = parseDateKey(task.dueDate)
        at.setHours(hours, minutes, 0, 0)
        if (at.getTime() > now.getTime()) {
          upcoming.push({ task, kind: 'due', at: at.getTime() })
        }
      }
    })
    upcoming.sort((a, b) => a.at - b.at)
    upcoming.splice(4)
  }

  return {
    settings,
    enabled: settings.enabled,
    permission,
    supported: permission !== 'unsupported',
    reminder,
    upcoming,
    enableReminders,
    disableReminders,
    requestPermission,
    testNotification,
    dismissReminder,
    updateBefore,
    updateDue,
  }
}
