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
  const [priority, setPriority] = useState(initial?.priority ?? 'none')
  const [recurrence, setRecurrence] = useState(initial?.recurrence ?? 'none')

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
    <form onSubmit={submit} className="glass rounded-[1.75rem] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-xl font-semibold leading-none text-wine-900">
          {initial ? 'Edit task' : 'New task'}
        </h2>
        {defaultDateLabel && (
          <span className="rounded-full border border-wine-600/15 bg-wine-600/10 px-2.5 py-1 text-[11px] font-medium text-wine-700">
            Adding to {defaultDateLabel}
          </span>
        )}
      </div>

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What needs to be done?"
        className="field w-full py-2.5"
        autoFocus={!initial}
        aria-label="Task title"
      />

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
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

      <div className="mt-5 flex justify-end gap-2">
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
    </form>
  )
}
