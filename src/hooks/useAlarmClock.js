import { useCallback, useEffect, useState } from 'react'
import { loadSoundPrefs, startAlarm, stopAlarm } from '../lib/sound'

// A clock alarm that lives outside the Focus page, like the focus timer, so
// it still rings if the person wanders into another section while waiting.
// It is stored per device with an absolute nextRing timestamp.
const STORAGE_KEY = 'agenda-focus-alarm'
const DEFAULT_TIME = '07:00'
const SNOOZE_MS = 5 * 60 * 1000
const RING_GRACE_MS = 90 * 1000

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

function emptyAlarm(time = DEFAULT_TIME, snoozeEnabled = true) {
  return {
    enabled: false,
    time,
    nextAt: null,
    snoozed: false,
    ringing: false,
    snoozeEnabled,
  }
}

function loadAlarm() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyAlarm()
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return emptyAlarm()
    }
    const time = isValidAlarmTime(parsed.time) ? parsed.time : DEFAULT_TIME
    const snoozeEnabled = parsed.snoozeEnabled !== false
    if (!parsed.enabled) return emptyAlarm(time, snoozeEnabled)

    const now = Date.now()
    let nextAt = Number.isFinite(parsed.nextAt)
      ? parsed.nextAt
      : nextAlarmAt(time, now)
    let snoozed = Boolean(parsed.snoozed)
    let ringing = false

    if (nextAt <= now) {
      // A moment late (e.g. a reload at the alarm minute) still rings; an
      // alarm that passed while the app was closed moves to its next time.
      if (now - nextAt <= RING_GRACE_MS) {
        ringing = true
      } else {
        nextAt = nextAlarmAt(time, now)
        snoozed = false
      }
    }

    return { enabled: true, time, nextAt, snoozed, ringing, snoozeEnabled }
  } catch {
    return emptyAlarm()
  }
}

export function useAlarmClock() {
  const [alarm, setAlarm] = useState(loadAlarm)

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          enabled: alarm.enabled,
          time: alarm.time,
          nextAt: alarm.nextAt,
          snoozed: alarm.snoozed,
          snoozeEnabled: alarm.snoozeEnabled,
        })
      )
    } catch {
      // keep working in memory if storage is unavailable
    }
  }, [
    alarm.enabled,
    alarm.time,
    alarm.nextAt,
    alarm.snoozed,
    alarm.snoozeEnabled,
  ])

  useEffect(() => {
    if (!alarm.enabled || alarm.ringing || !alarm.nextAt) return undefined

    function check() {
      const now = Date.now()
      setAlarm((prev) => {
        if (
          !prev.enabled ||
          prev.ringing ||
          !prev.nextAt ||
          now < prev.nextAt
        ) {
          return prev
        }
        return { ...prev, ringing: true }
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
  }, [alarm.enabled, alarm.ringing, alarm.nextAt])

  useEffect(() => {
    if (!alarm.ringing) return undefined
    const prefs = loadSoundPrefs()
    if (prefs.enabled) startAlarm(prefs.tone)
    return () => stopAlarm()
  }, [alarm.ringing])

  const setAlarmTime = useCallback((time) => {
    if (!isValidAlarmTime(time)) return false
    stopAlarm()
    setAlarm((prev) => ({
      enabled: true,
      time,
      nextAt: nextAlarmAt(time),
      snoozed: false,
      ringing: false,
      snoozeEnabled: prev.snoozeEnabled !== false,
    }))
    return true
  }, [])

  const turnOffAlarm = useCallback(() => {
    stopAlarm()
    setAlarm((prev) => ({
      ...emptyAlarm(prev.time, prev.snoozeEnabled !== false),
    }))
  }, [])

  const stopRinging = useCallback(() => {
    stopAlarm()
    setAlarm((prev) => {
      if (!prev.enabled || !isValidAlarmTime(prev.time)) {
        return { ...prev, ringing: false }
      }
      return {
        ...prev,
        ringing: false,
        snoozed: false,
        nextAt: nextAlarmAt(prev.time),
      }
    })
  }, [])

  const snoozeAlarm = useCallback(() => {
    stopAlarm()
    setAlarm((prev) => {
      if (!prev.enabled) return { ...prev, ringing: false }
      if (prev.snoozeEnabled === false) {
        return {
          ...prev,
          ringing: false,
          snoozed: false,
          nextAt: isValidAlarmTime(prev.time)
            ? nextAlarmAt(prev.time)
            : prev.nextAt,
        }
      }
      return {
        ...prev,
        ringing: false,
        snoozed: true,
        nextAt: Date.now() + SNOOZE_MS,
      }
    })
  }, [])

  const setSnoozeEnabled = useCallback((value) => {
    setAlarm((prev) => ({ ...prev, snoozeEnabled: Boolean(value) }))
  }, [])

  return {
    ...alarm,
    setAlarmTime,
    turnOffAlarm,
    stopRinging,
    snoozeAlarm,
    setSnoozeEnabled,
  }
}
