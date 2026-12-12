import { useEffect, useState } from 'react'
import { TRASH_DAYS, trashDaysLeft } from '../hooks/useTrash'

function KindIcon({ kind, archived = false }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
        archived
          ? 'bg-wine-600/10 text-wine-600'
          : kind === 'task'
            ? 'bg-wine-600/10 text-wine-700'
            : 'bg-amber-500/15 text-amber-800'
      }`}
    >
      {kind === 'task' ? (
        <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M5.2 8.2l2 2 3.6-4"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
          <path
            d="M4 2h5.5L13 5.5V14H4a1 1 0 01-1-1V3a1 1 0 011-1z"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d="M9 2v4h4M5.5 8.5h5M5.5 11h3"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      )}
    </span>
  )
}

function ActionButton({ children, onClick, danger = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors ${
        danger
          ? 'text-red-700 hover:bg-red-100/70'
          : 'text-wine-700 hover:bg-white/60'
      }`}
    >
      {children}
    </button>
  )
}

export default function KeepPanel({
  open,
  onClose,
  trashEntries,
  onRestoreTrash,
  onDeleteForever,
  onEmptyTrash,
  archivedTasks,
  archivedNotes,
  onUnarchiveTask,
  onUnarchiveNote,
  onTrashArchived,
}) {
  const [tab, setTab] = useState('archive')
  const [confirmId, setConfirmId] = useState(null)
  const [confirmEmpty, setConfirmEmpty] = useState(false)

  useEffect(() => {
    if (open) {
      setTab(trashEntries.length ? 'trash' : 'archive')
      setConfirmId(null)
      setConfirmEmpty(false)
    }
  }, [open, trashEntries.length])

  if (!open) return null

  const archiveCount = archivedTasks.length + archivedNotes.length
  const archives = [
    ...archivedNotes.map((note) => ({ kind: 'note', item: note })),
    ...archivedTasks.map((task) => ({ kind: 'task', item: task })),
  ]

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Archive and trash"
    >
      <button
        type="button"
        aria-label="Close archive and trash"
        onClick={onClose}
        className="absolute inset-0 bg-wine-950/75 backdrop-blur-md"
      />
      <div className="glass animate-day-zoom relative flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-[1.75rem]">
        <div className="flex items-start justify-between gap-3 border-b border-white/50 p-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-wine-600">
              Keep
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold leading-none text-wine-900">
              Archive &amp; trash
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full border border-white/70 bg-white/40 p-2 text-wine-600 transition-colors hover:bg-white/70 hover:text-wine-900"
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

        <div className="flex gap-1.5 border-b border-white/50 px-5 py-3">
          {[
            { id: 'archive', label: 'Archive', count: archiveCount },
            { id: 'trash', label: 'Trash', count: trashEntries.length },
          ].map(({ id, label, count }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-pressed={tab === id}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                tab === id
                  ? 'bg-gradient-to-b from-wine-600 to-wine-800 text-cream-100 shadow-[0_8px_18px_-8px_rgba(58,0,12,0.8),inset_0_1px_0_rgba(255,255,255,0.2)]'
                  : 'border border-white/60 bg-white/30 text-wine-700 hover:bg-white/60'
              }`}
            >
              {label}
              <span
                className={`text-[10px] ${
                  tab === id ? 'text-cream-200/80' : 'text-wine-500/70'
                }`}
              >
                {count}
              </span>
            </button>
          ))}
        </div>

        <div className="scroll-wine min-h-0 flex-1 overflow-y-auto p-5">
          {tab === 'archive' ? (
            archives.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-wine-400/30 bg-white/20 px-4 py-10 text-center text-xs leading-relaxed text-wine-600">
                Nothing archived. Archive a note or a task to keep it out of the
                way without losing it.
              </p>
            ) : (
              <ul className="space-y-2">
                {archives.map(({ kind, item }) => (
                  <li
                    key={`${kind}-${item.id}`}
                    className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/35 px-3 py-2.5"
                  >
                    <KindIcon kind={kind} archived />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-wine-900">
                        {item.title || item.body?.slice(0, 60) || 'Untitled'}
                      </p>
                      <p className="text-[9px] uppercase tracking-[0.14em] text-wine-500">
                        {kind === 'task' ? 'Task' : 'Note'}
                        {item.dueDate ? ` · ${item.dueDate}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-shrink-0 items-center gap-0.5">
                      <ActionButton
                        onClick={() =>
                          kind === 'task'
                            ? onUnarchiveTask(item.id)
                            : onUnarchiveNote(item.id)
                        }
                      >
                        Restore
                      </ActionButton>
                      <ActionButton
                        danger
                        onClick={() => onTrashArchived(kind, item)}
                      >
                        Trash
                      </ActionButton>
                    </div>
                  </li>
                ))}
              </ul>
            )
          ) : trashEntries.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-wine-400/30 bg-white/20 px-4 py-10 text-center text-xs leading-relaxed text-wine-600">
              Trash is empty. Deleted tasks and notes rest here for {TRASH_DAYS}{' '}
              days before they disappear for good.
            </p>
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-500">
                  Auto-deleted after {TRASH_DAYS} days
                </p>
                <ActionButton
                  danger
                  onClick={() => {
                    if (confirmEmpty) {
                      onEmptyTrash()
                      setConfirmEmpty(false)
                    } else {
                      setConfirmEmpty(true)
                    }
                  }}
                >
                  {confirmEmpty ? 'Sure? Empty' : 'Empty trash'}
                </ActionButton>
              </div>
              <ul className="space-y-2">
                {trashEntries.map((entry) => {
                  const daysLeft = trashDaysLeft(entry.deletedAt)
                  return (
                    <li
                      key={entry.id}
                      className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/35 px-3 py-2.5"
                    >
                      <KindIcon kind={entry.kind} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-wine-900">
                          {entry.title}
                        </p>
                        <p className="text-[9px] uppercase tracking-[0.14em] text-wine-500">
                          {entry.kind === 'task' ? 'Task' : 'Note'} ·{' '}
                          {daysLeft === 0
                            ? 'leaving today'
                            : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`}
                        </p>
                      </div>
                      <div className="flex flex-shrink-0 items-center gap-0.5">
                        <ActionButton onClick={() => onRestoreTrash(entry)}>
                          Restore
                        </ActionButton>
                        {confirmId === entry.id ? (
                          <ActionButton
                            danger
                            onClick={() => {
                              onDeleteForever(entry.id)
                              setConfirmId(null)
                            }}
                          >
                            Sure?
                          </ActionButton>
                        ) : (
                          <ActionButton
                            danger
                            onClick={() => setConfirmId(entry.id)}
                          >
                            Delete
                          </ActionButton>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
