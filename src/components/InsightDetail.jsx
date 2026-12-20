import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  CompletedDetail,
  CompletionDetail,
  FocusDetail,
  StreakDetail,
  TasksCompletedDetail,
} from './InsightTaskViews'
import {
  ConsistencyDetail,
  Next7DaysDetail,
  OpenByPriorityDetail,
  WeeklyRhythmDetail,
  WhatINoticeDetail,
} from './InsightHabitViews'
import { formatRange, plural } from './insightUi'

const EXIT_MS = 190

const TITLES = {
  completed: 'Completed',
  'focus-time': 'Focus time',
  'focus-chart': 'Focus time',
  completion: 'Completion rate',
  'completion-rate': 'Completion rate',
  streak: 'Streak',
  'tasks-completed': 'Tasks completed',
  'weekly-rhythm': 'Weekly rhythm',
  'next-7-days': 'Next 7 days',
  consistency: 'Consistency',
  'open-by-priority': 'Open by priority',
  'what-i-notice': 'What I notice',
}

function DetailBody({ id, data, chartSeries, onExport }) {
  switch (id) {
    case 'completed':
      return <CompletedDetail data={data} />
    case 'focus-time':
    case 'focus-chart':
      return <FocusDetail data={data} chartSeries={chartSeries} />
    case 'completion':
    case 'completion-rate':
      return <CompletionDetail data={data} />
    case 'streak':
      return <StreakDetail data={data} />
    case 'tasks-completed':
      return <TasksCompletedDetail data={data} chartSeries={chartSeries} />
    case 'weekly-rhythm':
      return <WeeklyRhythmDetail data={data} />
    case 'next-7-days':
      return <Next7DaysDetail data={data} />
    case 'consistency':
      return <ConsistencyDetail data={data} />
    case 'open-by-priority':
      return <OpenByPriorityDetail data={data} />
    case 'what-i-notice':
      return <WhatINoticeDetail data={data} onExport={onExport} />
    default:
      return null
  }
}

// Opens one Insights box into a larger, detailed read-out. It lives in a
// portal so it stays clear of the page's hover-zoom and entrance layers.
export default function InsightDetail({
  id,
  data,
  chartSeries,
  range,
  onClose,
  onExport,
}) {
  const [closing, setClosing] = useState(false)
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const triggerRef = useRef(null)
  const closingRef = useRef(false)
  const timerRef = useRef(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!id) return undefined
    closingRef.current = false
    setClosing(false)
    triggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 70)

    function handleKey(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        requestClose()
        return
      }
      if (event.key !== 'Tab') return
      const dialog = dialogRef.current
      if (!dialog) return
      const focusables = [
        ...dialog.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        ),
      ].filter((el) => !el.hasAttribute('disabled') && el.getClientRects().length > 0)
      if (!focusables.length) {
        event.preventDefault()
        return
      }
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (!dialog.contains(document.activeElement)) {
        event.preventDefault()
        first.focus()
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKey)
    return () => {
      window.clearTimeout(focusTimer)
      window.clearTimeout(timerRef.current)
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKey)
      const trigger = triggerRef.current
      triggerRef.current = null
      if (trigger && document.contains(trigger)) {
        window.setTimeout(() => {
          if (document.contains(trigger)) trigger.focus({ preventScroll: true })
        }, 0)
      }
    }
    // requestClose only reads refs and stable state setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  function requestClose() {
    if (closingRef.current) return
    closingRef.current = true
    setClosing(true)
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(
      () => onCloseRef.current?.(),
      EXIT_MS
    )
  }

  if (!id || !data) return null
  const title = TITLES[id] || 'Insight'

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="insight-detail-title"
      data-insight-detail={id}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close insight details"
        onClick={requestClose}
        data-insight-backdrop="true"
        className={`absolute inset-0 cursor-default bg-wine-950/65 backdrop-blur-md ${
          closing ? 'animate-fade-out' : 'animate-fade-in'
        }`}
      />

      <div
        ref={dialogRef}
        className={`glass relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] ${
          closing ? 'animate-insight-out' : 'animate-insight-in'
        }`}
      >
        <header className="flex items-start justify-between gap-3 border-b border-white/50 px-5 pb-4 pt-5 sm:px-7 sm:pb-5">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-wine-600">
              Insights &middot; {range?.label || 'Range'}
            </p>
            <h2
              id="insight-detail-title"
              className="mt-1.5 font-serif text-3xl font-semibold leading-none text-wine-900 sm:text-4xl"
            >
              {title}
            </h2>
            <p className="mt-2 text-[11px] text-wine-500">
              {formatRange(data.rangeStart, data.rangeEnd)} &middot;{' '}
              {plural(data.days, 'day')}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={requestClose}
            aria-label="Close insight details"
            data-insight-close="true"
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-white/70 bg-white/40 text-wine-700 transition-colors hover:bg-white/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50"
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 14 14"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 3l8 8M11 3l-8 8"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

        <div className="scroll-wine flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6">
          <DetailBody
            id={id}
            data={data}
            chartSeries={chartSeries}
            onExport={onExport}
          />
        </div>
      </div>
    </div>,
    document.body
  )
}
