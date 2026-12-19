import { useCallback, useEffect, useRef, useState } from 'react'
import { primeAudio, ringForTimer } from '../lib/sound'

// The timer lives outside the Focus view so it keeps running while you visit
// other sections. It is stored with an absolute end time, so reloading the app
// also resumes the same countdown instead of starting over.
const STORAGE_KEY = 'agenda-focus-timer'
const DEFAULT_DURATION = 25 * 60

function emptyTimer(duration = DEFAULT_DURATION) {
  return {
    duration,
    endAt: null,
    remaining: duration,
    running: false,
    finished: false,
    selectedTask: '',
  }
}

function loadTimer() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null
    }
    const duration =
      Number.isFinite(parsed.duration) && parsed.duration > 0
        ? parsed.duration
        : DEFAULT_DURATION
    const selectedTask =
      typeof parsed.selectedTask === 'string' ? parsed.selectedTask : ''

    if (parsed.running && Number.isFinite(parsed.endAt)) {
      const left = Math.max(0, Math.ceil((parsed.endAt - Date.now()) / 1000))
      // Expired while the app was closed: start fresh instead of adding a
      // session the person may not have actually finished.
      if (left <= 0) return { ...emptyTimer(duration), selectedTask }
      return {
        duration,
        endAt: parsed.endAt,
        remaining: left,
        running: true,
        finished: false,
        selectedTask,
      }
    }

    const remaining = Number.isFinite(parsed.remaining)
      ? Math.min(Math.max(0, parsed.remaining), duration)
      : duration
    return {
      duration,
      endAt: null,
      remaining,
      running: false,
      finished: Boolean(parsed.finished) && remaining === 0,
      selectedTask,
    }
  } catch {
    return null
  }
}

export function useFocusTimer({ addSession, tasks }) {
  const [timer, setTimer] = useState(() => loadTimer() ?? emptyTimer())
  const completingRef = useRef(false)

  const activeTask = tasks.find((task) => task.id === timer.selectedTask) ?? null
  const progress = timer.duration > 0 ? timer.remaining / timer.duration : 0

  // Persist on meaningful changes only; "remaining" ticks every second while
  // running and is recomputed from endAt on load, so it is left out then.
  const storedRemaining = timer.running ? null : timer.remaining
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          duration: timer.duration,
          endAt: timer.running ? timer.endAt : null,
          remaining: storedRemaining,
          running: timer.running,
          finished: timer.finished,
          selectedTask: timer.selectedTask,
        })
      )
    } catch {
      // keep working in memory if storage is unavailable
    }
  }, [
    timer.duration,
    timer.running,
    timer.endAt,
    timer.finished,
    timer.selectedTask,
    storedRemaining,
  ])

  useEffect(() => {
    if (!timer.running || !timer.endAt) return

    function tick() {
      const left = Math.max(0, Math.ceil((timer.endAt - Date.now()) / 1000))
      if (left > 0) {
        setTimer((prev) =>
          prev.remaining === left ? prev : { ...prev, remaining: left }
        )
        return
      }
      if (completingRef.current) return
      completingRef.current = true
      addSession({
        minutes: timer.duration / 60,
        taskId: activeTask?.id ?? null,
        taskTitle: activeTask?.title ?? '',
        subjectId: activeTask?.subjectId ?? null,
        subjectName: activeTask?.subjectName ?? '',
      })
      ringForTimer()
      setTimer((prev) => ({
        ...prev,
        running: false,
        endAt: null,
        remaining: 0,
        finished: true,
      }))
      completingRef.current = false
    }

    tick()
    const interval = setInterval(tick, 250)
    return () => clearInterval(interval)
  }, [timer.running, timer.endAt, timer.duration, activeTask, addSession])

  const setSeconds = useCallback((seconds) => {
    const value = Math.max(1, Math.min(24 * 60 * 60 - 1, Math.round(seconds)))
    setTimer((prev) =>
      prev.running
        ? prev
        : {
            ...prev,
            duration: value,
            remaining: value,
            endAt: null,
            finished: false,
          }
    )
  }, [])

  const start = useCallback(() => {
    primeAudio()
    setTimer((prev) => {
      const seconds = prev.remaining <= 0 ? prev.duration : prev.remaining
      if (seconds <= 0) return prev
      completingRef.current = false
      return {
        ...prev,
        remaining: seconds,
        endAt: Date.now() + seconds * 1000,
        running: true,
        finished: false,
      }
    })
  }, [])

  const pause = useCallback(() => {
    setTimer((prev) => {
      if (!prev.running) return prev
      const left = Math.max(0, Math.ceil((prev.endAt - Date.now()) / 1000))
      return { ...prev, remaining: left, endAt: null, running: false }
    })
  }, [])

  const reset = useCallback(() => {
    setTimer((prev) => ({
      ...prev,
      running: false,
      endAt: null,
      remaining: prev.duration,
      finished: false,
    }))
  }, [])

  const selectTask = useCallback((id) => {
    setTimer((prev) => ({ ...prev, selectedTask: id }))
  }, [])

  return {
    ...timer,
    activeTask,
    progress,
    setSeconds,
    start,
    pause,
    reset,
    selectTask,
  }
}
