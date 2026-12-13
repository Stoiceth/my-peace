import { useEffect, useRef, useState } from 'react'

const TONES = {
  cream: { card: 'bg-[#fbf3de] border-[#e9d9b6]', dot: 'bg-[#fbf3de] border-[#cdb78c]' },
  blush: { card: 'bg-[#f7e3dd] border-[#e6c7bd]', dot: 'bg-[#f7e3dd] border-[#d8a99b]' },
  husk: { card: 'bg-[#f0e6cf] border-[#dccaa4]', dot: 'bg-[#f0e6cf] border-[#c6b088]' },
  rose: { card: 'bg-[#f2e0e4] border-[#e0c2ca]', dot: 'bg-[#f2e0e4] border-[#cba1ab]' },
}

function formatWhen(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
  })
}

export default function NoteView({
  note,
  onClose,
  onSave,
  onDelete,
  onArchive,
  onPin,
  onOrganize,
}) {
  const [title, setTitle] = useState(note?.title ?? '')
  const [body, setBody] = useState(note?.body ?? '')
  const [color, setColor] = useState(note?.color ?? 'cream')
  const [closing, setClosing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const closeRef = useRef(null)

  useEffect(() => {
    setClosing(false)
    setConfirmDelete(false)
  }, [note?.id])

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') closeRef.current?.()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [])

  if (!note) return null

  const tone = TONES[color] ?? TONES.cream
  const dirty =
    title !== (note.title ?? '') ||
    body !== (note.body ?? '') ||
    color !== (note.color ?? 'cream')

  function save() {
    if (!body.trim()) return false
    onSave(note.id, {
      title: title.trim(),
      body: body.trim(),
      color,
    })
    return true
  }

  function requestClose() {
    if (body.trim()) save()
    setClosing(true)
    setTimeout(onClose, 190)
  }

  closeRef.current = requestClose

  return (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Note: ${note.title || 'untitled'}`}
    >
      <button
        type="button"
        aria-label="Close note"
        onClick={requestClose}
        className={`absolute inset-0 bg-wine-950/55 backdrop-blur-md ${
          closing ? 'animate-fade-out' : 'animate-fade-in'
        }`}
      />

      <div
        className={`relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] border shadow-[0_50px_120px_-40px_rgba(0,0,0,0.8)] ${
          tone.card
        } ${closing ? 'animate-day-zoom-out' : 'animate-day-zoom'}`}
      >
        <header className="flex items-start justify-between gap-3 border-b border-black/5 px-5 pb-4 pt-5 sm:px-6">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-wine-500">
              {note.pinned ? 'Pinned note' : 'Note'}
            </p>
            <p className="mt-1 text-xs text-wine-500">
              {formatWhen(note.updatedAt ?? note.createdAt)}
              {dirty ? ' · unsaved changes' : ''}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onPin(note.id)}
              aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
              title={note.pinned ? 'Unpin note' : 'Pin note'}
              className={`rounded-full p-2 transition-colors hover:bg-white/60 ${
                note.pinned ? 'text-wine-800' : 'text-wine-500'
              }`}
            >
              <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
                <path
                  d="M9.5 2.5l4 4-2.5 1-2 4.5-1.5-.5-3 3-.5-.5 3-3-.5-1.5L11 8l1-2.5z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={requestClose}
              aria-label="Close"
              className="rounded-full border border-white/60 bg-white/40 p-2 text-wine-600 transition-colors hover:bg-white/70 hover:text-wine-900"
            >
              <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3.5 3.5l9 9M12.5 3.5l-9 9"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </header>

        <div className="scroll-wine min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Untitled note"
            aria-label="Note title"
            className="w-full border-none bg-transparent font-serif text-2xl font-semibold leading-snug text-wine-900 placeholder:text-wine-400/50 focus:outline-none sm:text-3xl"
          />

          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Write it down before it slips away…"
            aria-label="Note body"
            autoFocus={!note.title}
            className="mt-3 min-h-[15rem] w-full resize-none border-none bg-transparent text-[15px] leading-relaxed text-wine-800 placeholder:text-wine-400/50 focus:outline-none sm:min-h-[20rem] sm:text-base"
          />

          <div className="mt-2 flex items-center gap-1.5">
            <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-wine-500">
              Color
            </span>
            {Object.entries(TONES).map(([name, swatch]) => (
              <button
                key={name}
                type="button"
                onClick={() => setColor(name)}
                aria-label={`${name} note`}
                aria-pressed={color === name}
                className={`h-6 w-6 rounded-full border ${swatch.dot} transition-transform ${
                  color === name
                    ? 'scale-110 ring-2 ring-wine-600/50 ring-offset-1 ring-offset-cream-100'
                    : 'hover:scale-105'
                }`}
              />
            ))}
          </div>
        </div>

        <footer className="flex flex-wrap items-center gap-2 border-t border-black/5 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onOrganize(note)}
              className="rounded-full px-3 py-2 text-xs font-medium text-wine-600 transition-colors hover:bg-white/60 hover:text-wine-900"
            >
              Organize
            </button>
            <button
              type="button"
              onClick={() => onArchive(note.id)}
              className="rounded-full px-3 py-2 text-xs font-medium text-wine-600 transition-colors hover:bg-white/60 hover:text-wine-900"
            >
              Archive
            </button>
            {confirmDelete ? (
              <span className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-full px-2.5 py-2 text-xs font-medium text-wine-600 transition-colors hover:bg-white/60"
                >
                  Keep
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(note.id)
                    onClose()
                  }}
                  className="rounded-full bg-red-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-800"
                >
                  Delete
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="rounded-full px-3 py-2 text-xs font-medium text-wine-500 transition-colors hover:bg-red-100/70 hover:text-red-700"
              >
                Delete
              </button>
            )}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={requestClose}
              className="rounded-full px-4 py-2 text-sm font-medium text-wine-600 transition-colors hover:bg-white/60"
            >
              Done
            </button>
            <button
              type="button"
              onClick={save}
              disabled={!body.trim() || !dirty}
              className="btn-wine px-5 py-2 text-sm font-semibold disabled:opacity-50"
            >
              Save
            </button>
          </div>
        </footer>
      </div>
    </div>
  )
}
