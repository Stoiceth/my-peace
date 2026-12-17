import { useEffect, useState } from 'react'
import { parseDateKey, RECUR_INTERVALS } from '../hooks/useTasks'

const PRIORITIES = ['none', 'low', 'medium', 'high']

export default function TaskForm({
  onAdd,
  initial,
  onCancel,
  onSave,
  defaultDueDate,
}) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [dueDate, setDueDate] = useState(
    initial?.dueDate ?? defaultDueDate ?? ''
  )
  const [startTime, setStartTime] = useState(initial?.startTime ?? '')
  const [endTime, setEndTime] = useState(initial?.endTime ?? '')
  const [priority, setPriority] = useState(initial?.priority ?? 'none')
  const [recurrence, setRecurrence] = useState(initial?.recurrence ?? 'none')
  // Compact by default so the calendar gets the room. Opens when the card is
  // hovered, focused, or edited.
  const [expanded, setExpanded] = useState(Boolean(initial))

  useEffect(() => {
    if (initial) setExpanded(true)
  }, [initial])

  // When a calendar day is picked, pre-fill the date unless one was typed already.
  useEffect(() => {
    if (!initial && defaultDueDate) {
      setDueDate((prev) => prev || defaultDueDate)
    }
  }, [defaultDueDate, initial])

  function submit(e) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return

    const data = {
      title: trimmed,
      notes: notes.trim(),
      dueDate: dueDate || null,
      startTime: startTime || null,
      endTime: startTime && endTime ? endTime : null,
      priority,
      recurrence,
    }

    if (initial) {
      onSave(data)
      return
    }

    onAdd(data)
    setTitle('')
    setNotes('')
    setDueDate(defaultDueDate ?? '')
    setStartTime('')
    setEndTime('')
    setPriority('none')
    setRecurrence('none')
  }

  const defaultDateLabel =
    !initial && defaultDueDate
      ? parseDateKey(defaultDueDate).toLocaleDateString(undefined, {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        })
      : null

  return (
    <form
      onSubmit={submit}
      className="glass rounded-[1.75rem] px-4 py-3 sm:px-5 sm:py-4"
    >
      <div
        className="fx-rise flex flex-wrap items-center gap-2"
        style={{ '--fx-delay': '60ms' }}
      >
        <h2 className="font-serif text-lg font-semibold leading-none text-wine-900 sm:text-xl">
          {initial ? 'Edit task' : 'New task'}
        </h2>
        {defaultDateLabel && (
          <span className="rounded-full border border-wine-600/15 bg-wine-600/10 px-2.5 py-1 text-[11px] font-medium text-wine-700">
            Adding to {defaultDateLabel}
          </span>
        )}
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-wine-600 transition-colors hover:bg-white/60 hover:text-wine-900"
        >
          {expanded ? 'Fewer options' : 'More options'}
          <svg
            className={`h-3 w-3 transition-transform ${expanded ? 'rotate-180' : ''}`}
            viewBox="0 0 12 12"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2.5 4.5L6 8l3.5-3.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div
        className="fx-rise mt-2 flex items-center gap-2"
        style={{ '--fx-delay': '110ms' }}
      >
        <input
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            if (e.target.value.trim()) setExpanded(true)
          }}
          placeholder="What needs to be done?"
          className="field w-full flex-1 py-2.5"
          autoFocus={Boolean(initial)}
          aria-label="Task title"
        />
        {!expanded && (
          <button
            type="submit"
            disabled={!title.trim()}
            className="btn-wine flex-shrink-0 px-4 py-2.5 text-sm font-semibold"
          >
            Add
          </button>
        )}
      </div>

      {expanded && (
        <div className="animate-fade-in">
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <label className="col-span-2 flex flex-col gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-700 sm:col-span-1">
              Due date
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="field font-sans tracking-normal"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-700">
              Starts
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="field font-sans tracking-normal"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-700">
              Ends
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                disabled={!startTime}
                className="field font-sans tracking-normal disabled:opacity-50"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-700">
              Priority
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="field font-sans tracking-normal"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p[0].toUpperCase() + p.slice(1)}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-700">
              Repeat
              <select
                value={recurrence}
                onChange={(e) => setRecurrence(e.target.value)}
                className="field font-sans tracking-normal"
              >
                <option value="none">Never</option>
                {RECUR_INTERVALS.map((r) => (
                  <option key={r} value={r}>
                    {r[0].toUpperCase() + r.slice(1)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="mt-3 flex flex-col gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-700">
            Notes
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional details"
              className="field font-sans tracking-normal"
            />
          </label>

          <div className="mt-4 flex justify-end gap-2">
            {initial && (
              <button
                type="button"
                onClick={onCancel}
                className="rounded-full px-4 py-2 text-sm font-medium text-wine-700 transition-colors hover:bg-white/50"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={!title.trim()}
              className="btn-wine px-5 py-2 text-sm font-semibold"
            >
              {initial ? 'Save changes' : 'Add task'}
            </button>
          </div>
        </div>
      )}
    </form>
  )
}
