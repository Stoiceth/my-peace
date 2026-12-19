import { useState } from 'react'
import { createPortal } from 'react-dom'
import { parseDateKey, todayStr, toDateKey } from '../hooks/useTasks'
import { groupByDate, parseNoteToTasks } from '../lib/noteParser'
import NoteView from './NoteView'
import { useBotName } from '../lib/profileContext'

const TONES = {
  cream: {
    card: 'bg-[#fbf3de] border-[#e9d9b6]',
    dot: 'bg-[#fbf3de] border-[#cdb78c]',
  },
  blush: {
    card: 'bg-[#f7e3dd] border-[#e6c7bd]',
    dot: 'bg-[#f7e3dd] border-[#d8a99b]',
  },
  husk: {
    card: 'bg-[#f0e6cf] border-[#dccaa4]',
    dot: 'bg-[#f0e6cf] border-[#c6b088]',
  },
  rose: {
    card: 'bg-[#f2e0e4] border-[#e0c2ca]',
    dot: 'bg-[#f2e0e4] border-[#cba1ab]',
  },
}

const PRIORITY_DOTS = {
  high: 'bg-wine-700',
  medium: 'bg-amber-500',
  low: 'bg-wine-400',
  none: 'bg-wine-200',
}

function formatWhen(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

function dateLabel(key, today) {
  if (key === today) return 'Today'
  const tomorrow = parseDateKey(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  if (key === toDateKey(tomorrow)) return 'Tomorrow'
  return parseDateKey(key).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export default function NotesBoard({
  notes,
  addNote,
  updateNote,
  deleteNote,
  togglePin,
  archiveNote,
  onOrganize,
  onNavigate,
  embedded = false,
}) {
  const [title, setTitle] = useState('')
  const botName = useBotName()
  const [body, setBody] = useState('')
  const [color, setColor] = useState('cream')
  const [zoomId, setZoomId] = useState(null)
  const [confirmId, setConfirmId] = useState(null)
  const [organizingId, setOrganizingId] = useState(null)
  const [organized, setOrganized] = useState(null)

  const today = todayStr()
  // Pinned notes first, then newest created to oldest. Stable sort keeps
  // newer notes ahead when two notes share the same timestamp.
  const sorted = [...notes].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    const aTime = Date.parse(a.createdAt)
    const bTime = Date.parse(b.createdAt)
    return (Number.isNaN(bTime) ? 0 : bTime) - (Number.isNaN(aTime) ? 0 : aTime)
  })

  const organizing = notes.find((note) => note.id === organizingId) ?? null
  const zoomNote = notes.find((note) => note.id === zoomId) ?? null
  const parsed = organizing
    ? parseNoteToTasks(organizing.body, today)
    : []
  const grouped = groupByDate(parsed)

  function submit(event) {
    event.preventDefault()
    if (!body.trim()) return
    addNote({ title, body, color })
    setTitle('')
    setBody('')
    setColor('cream')
  }

  function confirmOrganize() {
    if (!parsed.length) return
    onOrganize(parsed)
    setOrganized({ count: parsed.length, title: organizing?.title || 'your note' })
    setOrganizingId(null)
  }

  return (
    <div>
      {!embedded && (
        <header className="fx-stagger mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.4em] text-cream-200/70">
              Notes
            </p>
            <h1 className="mt-2 font-serif text-4xl font-semibold leading-none tracking-tight text-cream-100 sm:text-5xl">
              The board
            </h1>
            <p className="mt-3 max-w-xl text-sm text-cream-200/80">
              Loose thoughts, lists, and little reminders. {botName} can read them, and
              one tap turns a note into agenda tasks.
            </p>
          </div>
          <p className="rounded-full border border-white/25 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream-200/70">
            {notes.length} note{notes.length === 1 ? '' : 's'}
          </p>
        </header>
      )}

      {organized && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/30 bg-white/15 px-4 py-3 text-xs text-cream-100 backdrop-blur-md">
          <span>
            Added {organized.count} task{organized.count === 1 ? '' : 's'} from
            “{organized.title}” to your agenda.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate?.('agenda')}
              className="rounded-full border border-white/30 bg-white/20 px-3 py-1.5 text-[11px] font-semibold text-cream-50 transition-colors hover:bg-white/30"
            >
              Open agenda
            </button>
            <button
              type="button"
              onClick={() => setOrganized(null)}
              aria-label="Dismiss"
              className="rounded-full p-1.5 text-cream-200/70 transition-colors hover:bg-white/20 hover:text-cream-50"
            >
              <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                <path
                  d="M2.5 2.5l7 7M9.5 2.5l-7 7"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={submit}
        className="glass fx-stagger mb-6 rounded-[1.75rem] p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-semibold text-wine-900">
            New note
          </h2>
          <div className="flex items-center gap-1.5">
            {Object.entries(TONES).map(([name, tone]) => (
              <button
                key={name}
                type="button"
                onClick={() => setColor(name)}
                aria-label={`${name} note`}
                aria-pressed={color === name}
                className={`h-6 w-6 rounded-full border ${tone.dot} transition-transform ${
                  color === name
                    ? 'scale-110 ring-2 ring-wine-600/50 ring-offset-1 ring-offset-cream-100'
                    : 'hover:scale-105'
                }`}
              />
            ))}
          </div>
        </div>

        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Title (optional)"
          aria-label="Note title"
          className="field mt-3 w-full py-2 text-sm"
        />
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Write it down before it slips away…"
          aria-label="Note body"
          rows={3}
          className="field mt-2 w-full resize-y py-2 text-sm leading-relaxed"
        />
        <div className="mt-3 flex justify-end">
          <button
            type="submit"
            disabled={!body.trim()}
            className="btn-wine px-5 py-2 text-sm font-semibold"
          >
            Pin to board
          </button>
        </div>
      </form>

      {notes.length === 0 ? (
        <div
          className="fx-rise rounded-[1.75rem] border border-dashed border-white/30 bg-white/10 p-10 text-center backdrop-blur-sm"
          style={{ '--fx-delay': '120ms' }}
        >
          <p className="font-serif text-xl italic text-cream-100/90">
            The board is empty.
          </p>
          <p className="mt-2 text-sm text-cream-200/70">
            Write the first note above — {botName} will be able to read it.
          </p>
        </div>
      ) : (
        <div className="fx-stagger grid grid-cols-1 items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sorted.map((note, index) => {
            const tone = TONES[note.color] ?? TONES.cream
            const tilt = ((index % 3) - 1) * 0.9

            return (
              <article
                key={note.id}
                onClick={() => setZoomId(note.id)}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget) return
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    setZoomId(note.id)
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Open note ${note.title || note.body.slice(0, 40)}`}
                className={`group relative cursor-pointer rounded-[1.25rem] border p-4 shadow-[0_18px_34px_-24px_rgba(58,0,12,0.6)] transition-all hover:-translate-y-0.5 hover:shadow-[0_24px_44px_-26px_rgba(58,0,12,0.7)] focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50 ${tone.card}`}
                style={{ transform: `rotate(${tilt}deg)` }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1.5 h-4 w-16 -translate-x-1/2 -rotate-1 rounded-sm bg-white/45"
                />

                <div className="flex items-start justify-between gap-2">
                  {note.pinned && (
                    <span className="rounded-full bg-wine-600/15 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-wine-700">
                      Pinned
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation()
                      togglePin(note.id)
                    }}
                    aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                    className="ml-auto rounded-full p-1 text-wine-400 opacity-70 transition-all hover:bg-white/60 hover:text-wine-800 md:opacity-0 md:group-hover:opacity-100"
                  >
                    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M9.5 2.5l4 4-2.5 1-2 4.5-1.5-.5-3 3-.5-.5 3-3-.5-1.5L11 8l1-2.5z"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>

                <>
                    {note.title && (
                      <h3 className="mt-0.5 font-serif text-lg font-semibold leading-snug text-wine-900">
                        {note.title}
                      </h3>
                    )}
                    <p className="mt-1 whitespace-pre-line text-[13px] leading-relaxed text-wine-800">
                      {note.body}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-[9px] uppercase tracking-[0.16em] text-wine-500">
                        {formatWhen(note.updatedAt ?? note.createdAt)}
                      </span>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation()
                            setOrganizingId(note.id)
                          }}
                          aria-label="Organize note into agenda"
                          title="Organize into agenda"
                          className="rounded-full p-1.5 text-wine-500 transition-colors hover:bg-white/60 hover:text-wine-800"
                        >
                          <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
                            <rect
                              x="2"
                              y="3"
                              width="12"
                              height="11"
                              rx="2"
                              stroke="currentColor"
                              strokeWidth="1.3"
                            />
                            <path
                              d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3M8 8.5v3.5M6.25 10.25h3.5"
                              stroke="currentColor"
                              strokeWidth="1.3"
                              strokeLinecap="round"
                            />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation()
                            archiveNote(note.id)
                          }}
                          aria-label="Archive note"
                          title="Archive note"
                          className="rounded-full p-1.5 text-wine-500 transition-colors hover:bg-white/60 hover:text-wine-800"
                        >
                          <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
                            <path
                              d="M1.5 4.5h13v2h-13v-2zM2.5 6.5v6a1 1 0 001 1h9a1 1 0 001-1v-6"
                              stroke="currentColor"
                              strokeWidth="1.3"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M6 9h4"
                              stroke="currentColor"
                              strokeWidth="1.3"
                              strokeLinecap="round"
                            />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation()
                            setZoomId(note.id)
                          }}
                          aria-label="Edit note"
                          className="rounded-full p-1.5 text-wine-500 transition-colors hover:bg-white/60 hover:text-wine-800"
                        >
                          <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
                            <path
                              d="M11.3 1.7a1.5 1.5 0 012.1 2.1L4.5 12.7 1 14l1.3-3.5 9-8.8z"
                              stroke="currentColor"
                              strokeWidth="1.3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                        {confirmId === note.id ? (
                          <>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation()
                                setConfirmId(null)
                              }}
                              className="rounded-full px-2 py-1 text-[10px] font-medium text-wine-600 hover:bg-white/60"
                            >
                              Keep
                            </button>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation()
                                deleteNote(note.id)
                                setConfirmId(null)
                              }}
                              className="rounded-full bg-red-700 px-2 py-1 text-[10px] font-semibold text-white hover:bg-red-800"
                            >
                              Delete
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation()
                              setConfirmId(note.id)
                            }}
                            aria-label="Delete note"
                            className="rounded-full p-1.5 text-wine-500 transition-colors hover:bg-red-100/70 hover:text-red-700"
                          >
                            <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
                              <path
                                d="M2 4h12M5.5 4V2.5h5V4M4 4l.7 9.5a1 1 0 001 .9h4.6a1 1 0 001-.9L12 4"
                                stroke="currentColor"
                                strokeWidth="1.3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>
                  </>
              </article>
            )
          })}
        </div>
      )}

      {zoomNote &&
        createPortal(
          <NoteView
            key={zoomNote.id}
            note={zoomNote}
            onClose={() => setZoomId(null)}
            onSave={updateNote}
            onDelete={deleteNote}
            onArchive={(id) => {
              archiveNote(id)
              setZoomId(null)
            }}
            onPin={togglePin}
            onOrganize={(note) => {
              setZoomId(null)
              setOrganizingId(note.id)
            }}
          />,
          document.body
        )}

      {organizing &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Organize note into agenda"
          >
          <button
            type="button"
            aria-label="Close"
            onClick={() => setOrganizingId(null)}
            className="absolute inset-0 bg-wine-950/75 backdrop-blur-md"
          />
          <div className="glass animate-day-zoom relative flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-[1.75rem]">
            <div className="border-b border-white/50 p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-wine-600">
                Organize into agenda
              </p>
              <h2 className="mt-1 truncate font-serif text-2xl font-semibold text-wine-900">
                {organizing.title || 'This note'}
              </h2>
              <p className="mt-1 text-xs text-wine-700">
                {parsed.length
                  ? `${parsed.length} task${parsed.length === 1 ? '' : 's'} found. Dates, priorities and repeats are read from your lines.`
                  : 'Nothing to organize yet. Write one task per line.'}
              </p>
            </div>

            <div className="scroll-wine min-h-0 flex-1 overflow-y-auto p-5">
              {grouped.map(([date, list]) => (
                <div key={date} className="mb-4 last:mb-0">
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-wine-500">
                    {dateLabel(date, today)}
                  </p>
                  <ul className="space-y-1.5">
                    {list.map((task, index) => (
                      <li
                        key={`${task.title}-${index}`}
                        className="flex items-start gap-2 rounded-xl border border-white/60 bg-white/35 px-3 py-2"
                      >
                        <span
                          className={`mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full ${PRIORITY_DOTS[task.priority]}`}
                        />
                        <span className="min-w-0 flex-1 text-xs font-medium leading-relaxed text-wine-900">
                          {task.title}
                        </span>
                        {task.recurrence !== 'none' && (
                          <span className="flex-shrink-0 rounded-full bg-wine-600/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-wine-600">
                            {task.recurrence}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-white/50 p-4">
              <button
                type="button"
                onClick={() => setOrganizingId(null)}
                className="rounded-full px-4 py-2 text-xs font-medium text-wine-600 transition-colors hover:bg-white/50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmOrganize}
                disabled={!parsed.length}
                className="btn-wine px-5 py-2 text-xs font-semibold"
              >
                Add {parsed.length || ''} to agenda
              </button>
            </div>
          </div>
        </div>,
          document.body
        )}
    </div>
  )
}
