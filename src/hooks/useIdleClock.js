import { useCallback, useEffect, useRef, useState } from 'react'

export const IDLE_CLOCK_STORAGE_KEY = 'agenda-idle-clock'
export const IDLE_CLOCK_IDLE_MS = 2 * 60 * 1000
const CHECK_EVERY_MS = 1000

const ACTIVITY_EVENTS = [
  'pointerdown',
  'pointermove',
  'mousedown',
  'mousemove',
  'keydown',
  'wheel',
  'touchstart',
  'touchmove',
  'scroll',
  'input',
]

export function readIdleClockEnabled() {
  try {
    return localStorage.getItem(IDLE_CLOCK_STORAGE_KEY) !== '0'
  } catch {
    return true
  }
}

// Device-local idle screensaver: once the user has been still for a couple of
// minutes, the app can show the full-screen clock. Any interaction wakes it.
export function useIdleClock({ suppressed = false } = {}) {
  const [enabled, setEnabledState] = useState(readIdleClockEnabled)
  const [idle, setIdle] = useState(false)
  const lastActivityRef = useRef(Date.now())

  const setEnabled = useCallback((next) => {
    const value = Boolean(next)
    setEnabledState(value)
    try {
      localStorage.setItem(IDLE_CLOCK_STORAGE_KEY, value ? '1' : '0')
    } catch {
      // ignore private-mode storage errors
    }
    lastActivityRef.current = Date.now()
    if (!value) setIdle(false)
  }, [])

  const wake = useCallback(() => {
    lastActivityRef.current = Date.now()
    setIdle(false)
  }, [])

  // Every real interaction pushes the idle deadline forward. The overlay has
  // its own listener that blocks the waking event and hides the clock.
  useEffect(() => {
    function onActivity() {
      lastActivityRef.current = Date.now()
    }
    ACTIVITY_EVENTS.forEach((name) =>
      window.addEventListener(name, onActivity, {
        capture: true,
        passive: true,
      })
    )
    return () => {
      ACTIVITY_EVENTS.forEach((name) =>
        window.removeEventListener(name, onActivity, { capture: true })
      )
    }
  }, [])

  useEffect(() => {
    if (!enabled) {
      setIdle(false)
      return undefined
    }
    lastActivityRef.current = Date.now()

    function onVisibilityChange() {
      lastActivityRef.current = Date.now()
      if (document.visibilityState !== 'visible') setIdle(false)
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    const timer = window.setInterval(() => {
      if (suppressed) return
      if (document.visibilityState && document.visibilityState !== 'visible') {
        lastActivityRef.current = Date.now()
        return
      }
      if (Date.now() - lastActivityRef.current >= IDLE_CLOCK_IDLE_MS) {
        setIdle(true)
      }
    }, CHECK_EVERY_MS)

    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [enabled, suppressed])

  useEffect(() => {
    if (suppressed) setIdle(false)
  }, [suppressed])

  return {
    enabled,
    idle: enabled && !suppressed && idle,
    setEnabled,
    wake,
  }
}

export default useIdleClock
