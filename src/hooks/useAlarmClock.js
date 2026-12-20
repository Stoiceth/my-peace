import { useCallback, useEffect, useState } from 'react'
import { loadSoundPrefs, startAlarm, stopAlarm } from '../lib/sound'

// A clock alarm that lives outside the Focus page, like the focus timer, so
// it still rings if the person wanders into another section while waiting.
// Each alarm is stored per device with an absolute nextRing timestamp.
const STORAGE_KEY = 'agenda-focus-alarm'
const DEFAULT_TIME = '07:00'
const SNOOZE_MS = 5 * 60 * 1000
const RING_GRACE_MS = 90 * 1000
const MAX_ALARMS = 12

export function isValidAlarmTime(value) {
  return (
    typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
  )
}

// Next strictly-future local occurrence of "HH:mm". Setting an alarm for the
// current minute schedules tomorrow instead of ringing right away.
export function nextAlarmAt(time, from = Date.now()) {
  if (!isValidAlarmTime(time)) return null
  const now = new Date(from)
  const [hours, minutes] = time.split(':').map(Number)
  const target = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hours,
    minutes,
    0,
    0
  )
  if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 1)
  return target.getTime()
}

export function formatAlarmTime(time) {
  if (!isValidAlarmTime(time)) return ''
  const [hours, minutes] = time.split(':').map(Number)
  const date = new Date(2000, 0, 1, hours, minutes)
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function makeAlarmId() {
  return `alarm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

// Rebuild one stored alarm. Alarms that came due while the app was closed
// move quietly to their next occurrence; ones due right around a reload ring.
function restoreAlarm(entry, now) {
  if (!entry || typeof entry !== 'object') return null
  const time = isValidAlarmTime(entry.time) ? entry.time : DEFAULT_TIME
  const id =
    typeof entry.id === 'string' && entry.id ? entry.id : makeAlarmId()

  if (entry.enabled !== true) {
    return { id, time, enabled: false, nextAt: null, snoozed: false, ringing: false }
  }

  let nextAt = Number.isFinite(entry.nextAt)
    ? entry.nextAt
    : nextAlarmAt(time, now)
  let snoozed = Boolean(entry.snoozed)
  let ringing = false

  if (nextAt <= now) {
    if (now - nextAt <= RING_GRACE_MS) {
      ringing = true
    } else {
      nextAt = nextAlarmAt(time, now)
      snoozed = false
    }
  }

  return { id, time, enabled: true, nextAt, snoozed, ringing }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { alarms: [], snoozeEnabled: true }
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { alarms: [], snoozeEnabled: true }
    }

    const now = Date.now()
    const snoozeEnabled = parsed.snoozeEnabled !== false
    // Version 1 stored a single alarm; keep it as the first row. Older
    // disabled records came with a default time, so keep that row too.
    const rawList = Array.isArray(parsed.alarms)
      ? parsed.alarms
      : typeof parsed.time === 'string' || typeof parsed.enabled === 'boolean'
        ? [parsed]
        : []

    const seen = new Set()
    const alarms = []
    for (const entry of rawList.slice(0, MAX_ALARMS)) {
      const restored = restoreAlarm(entry, now)
      if (!restored) continue
      if (seen.has(restored.id)) restored.id = makeAlarmId()
      seen.add(restored.id)
      alarms.push(restored)
    }
    return { alarms, snoozeEnabled }
  } catch {
    return { alarms: [], snoozeEnabled: true }
  }
}

export function useAlarmClock() {
  const [state, setState] = useState(loadState)
  const { alarms, snoozeEnabled } = state

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          version: 2,
          snoozeEnabled,
          alarms: alarms.map(({ id, time, enabled, nextAt, snoozed }) => ({
            id,
            time,
            enabled,
            nextAt,
            snoozed,
          })),
        })
      )
    } catch {
      // keep working in memory if storage is unavailable
    }
  }, [alarms, snoozeEnabled])

  const hasPending = alarms.some(
    (alarm) =>
      alarm.enabled &&
      !alarm.ringing &&
      Number.isFinite(alarm.nextAt)
  )

  useEffect(() => {
    if (!hasPending) return undefined

    function check() {
      const now = Date.now()
      setState((prev) => {
        let changed = false
        const nextAlarms = prev.alarms.map((alarm) => {
          if (
            !alarm.enabled ||
            alarm.ringing ||
            !Number.isFinite(alarm.nextAt) ||
            now < alarm.nextAt
          ) {
            return alarm
          }
          changed = true
          return { ...alarm, ringing: true }
        })
        return changed ? { ...prev, alarms: nextAlarms } : prev
      })
    }

    check()
    const interval = window.setInterval(check, 1000)
    window.addEventListener('focus', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('focus', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [hasPending])

  const anyRinging = alarms.some((alarm) => alarm.ringing)

  useEffect(() => {
    if (!anyRinging) return undefined
    const prefs = loadSoundPrefs()
    if (prefs.enabled) startAlarm(prefs.tone)
    return () => stopAlarm()
  }, [anyRinging])

  const addAlarm = useCallback((time) => {
    if (!isValidAlarmTime(time)) return null
    const id = makeAlarmId()
    setState((prev) => {
      const now = Date.now()
      const existing = prev.alarms.find((alarm) => alarm.time === time)
      if (existing) {
        return {
          ...prev,
          alarms: prev.alarms.map((alarm) =>
            alarm.id === existing.id
              ? {
                  ...alarm,
                  enabled: true,
                  nextAt: nextAlarmAt(time, now),
                  snoozed: false,
                  ringing: false,
                }
              : alarm
          ),
        }
      }
      if (prev.alarms.length >= MAX_ALARMS) return prev
      return {
        ...prev,
        alarms: [
          ...prev.alarms,
          {
            id,
            time,
            enabled: true,
            nextAt: nextAlarmAt(time, now),
            snoozed: false,
            ringing: false,
          },
        ],
      }
    })
    return id
  }, [])

  const removeAlarm = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      alarms: prev.alarms.filter((alarm) => alarm.id !== id),
    }))
  }, [])

  const toggleAlarm = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      alarms: prev.alarms.map((alarm) => {
        if (alarm.id !== id) return alarm
        if (alarm.enabled) {
          return {
            ...alarm,
            enabled: false,
            nextAt: null,
            snoozed: false,
            ringing: false,
          }
        }
        return {
          ...alarm,
          enabled: true,
          nextAt: nextAlarmAt(alarm.time),
          snoozed: false,
          ringing: false,
        }
      }),
    }))
  }, [])

  const stopRinging = useCallback((id) => {
    setState((prev) => {
      const targetId =
        typeof id === 'string'
          ? id
          : prev.alarms.find((alarm) => alarm.ringing)?.id
      if (!targetId) return prev
      return {
        ...prev,
        alarms: prev.alarms.map((alarm) =>
          alarm.id === targetId
            ? {
                ...alarm,
                ringing: false,
                snoozed: false,
                nextAt: nextAlarmAt(alarm.time),
              }
            : alarm
        ),
      }
    })
  }, [])

  const snoozeAlarm = useCallback(
    (id) => {
      setState((prev) => {
        const targetId =
          typeof id === 'string'
            ? id
            : prev.alarms.find((alarm) => alarm.ringing)?.id
        if (!targetId) return prev
        return {
          ...prev,
          alarms: prev.alarms.map((alarm) => {
            if (alarm.id !== targetId) return alarm
            if (!alarm.enabled) return { ...alarm, ringing: false }
            if (!prev.snoozeEnabled) {
              return {
                ...alarm,
                ringing: false,
                snoozed: false,
                nextAt: nextAlarmAt(alarm.time),
              }
            }
            return {
              ...alarm,
              ringing: false,
              snoozed: true,
              nextAt: Date.now() + SNOOZE_MS,
            }
          }),
        }
      })
    },
    []
  )

  const setSnoozeEnabled = useCallback((value) => {
    setState((prev) => ({ ...prev, snoozeEnabled: Boolean(value) }))
  }, [])

  const ringingAlarm = alarms.find((alarm) => alarm.ringing) ?? null
  const nextAlarm =
    alarms
      .filter((alarm) => alarm.enabled && Number.isFinite(alarm.nextAt))
      .sort((a, b) => a.nextAt - b.nextAt)[0] ?? null

  return {
    alarms,
    enabled: alarms.some((alarm) => alarm.enabled),
    ringing: Boolean(ringingAlarm),
    ringingAlarm,
    nextAlarm,
    snoozeEnabled,
    addAlarm,
    removeAlarm,
    toggleAlarm,
    stopRinging,
    snoozeAlarm,
    setSnoozeEnabled,
  }
}
