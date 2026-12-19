import { useMemo, useState } from 'react'
import { formatStudyWhen, subjectColor } from '../lib/study'
import { PencilIcon, TrashIcon } from './StudyHubIcons'
import {
  ConfirmButtons,
  DANGER_ICON_BTN,
  ICON_BTN,
  SubjectChip,
  SubjectSelect,
} from './StudyBits'

const PAPER_TONES = [
  'bg-[#fbf3de] border-[#e9d9b6]',
  'bg-[#f7e3dd] border-[#e6c7bd]',
  'bg-[#f0e6cf] border-[#dccaa4]',
  'bg-[#f2e0e4] border-[#e0c2ca]',
]

function noteLabel(note) {
  return note.title ? note.title : note.body.slice(0, 32)
}

export default function StudyNotes({
  notes,
  subjects,
  addNote,
  updateNote,
  deleteNote,
}) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [subjectId, setSubjectId] = useState('')

  const [filterId, setFilterId] = useState('all')
  const [editingId, setEditingId] = useState(null)
  const [editNote, setEditNote] = useState(null)
  const [confirmId, setConfirmId] = useState(null)

  const subjectById = useMemo(
    () => new Map(subjects.map((subject) => [subject.id, subject])),
    [subjects]
  )

  const filters = useMemo(() => {
    const list = [{ id: 'all', label: 'All', color: null, count: notes.length }]
    subjects.forEach((subject) => {
      const count = notes.filter((note) => note.subjectId === subject.id).length
      if (count > 0) {
        list.push({
          id: subject.id,
          label: subject.name,
          color: subjectColor(subject.color).hex,
          count,
        })
      }
    })
    const generalCount = notes.filter(
      (note) => !subjectById.has(note.subjectId)
    ).length
    if (generalCount > 0) {
      list.push({
        id: 'none',
        label: 'General',
        color: null,
        count: generalCount,
      })
    }
    return list
  }, [notes, subjects, subjectById])

  const activeFilterId = filters.some((filter) => filter.id === filterId)
    ? filterId
    : 'all'

  const sorted = useMemo(
    () =>
      [...notes].sort((a, b) =>
        String(b.updatedAt ?? b.createdAt).localeCompare(
          String(a.updatedAt ?? a.createdAt)
        )
      ),
    [notes]
  )

  const filtered = useMemo(() => {
    if (activeFilterId === 'all') return sorted
    if (activeFilterId === 'none') {
      return sorted.filter((note) => !subjectById.has(note.subjectId))
    }
    return sorted.filter((note) => note.subjectId === activeFilterId)
  }, [sorted, activeFilterId, subjectById])

  function submitNote(event) {
    event.preventDefault()
    const trimmed = body.trim()
    if (!trimmed) return
    addNote({
      title: title.trim(),
      body: trimmed,
      subjectId: subjectById.has(subjectId) ? subjectId : '',
    })
    setTitle('')
    setBody('')
    setSubjectId('')
  }

  function startEdit(note) {
    setEditingId(note.id)
    setEditNote({
      title: note.title ?? '',
      body: note.body,
      subjectId: subjectById.has(note.subjectId) ? note.subjectId : '',
    })
    setConfirmId(null)
  }

  function cancelEdit() {
    setEditingId(null)
    setEditNote(null)
  }

  function saveEdit(event, id) {
    event.preventDefault()
    if (!editNote || !editNote.body.trim()) return
    updateNote(id, {
      title: editNote.title,
      body: editNote.body,
      subjectId: subjectById.has(editNote.subjectId)
        ? editNote.subjectId
        : '',
    })
    cancelEdit()
  }

  return (
    <div>
      <form
        onSubmit={submitNote}
        className="glass fx-stagger mb-5 rounded-[1.75rem] p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-semibold text-wine-900">
            New study note
          </h2>
          <span className="text-[10px] uppercase tracking-[0.14em] text-wine-500">
            Quick capture
          </span>
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Title (optional)"
            aria-label="Study note title"
            maxLength={120}
            className="field py-2 text-sm sm:max-w-[16rem]"
          />
          <SubjectSelect
            subjects={subjects}
            value={subjectId}
            onChange={setSubjectId}
            ariaLabel="Study note subject"
            placeholder="No subject"
            className="py-2 text-sm sm:max-w-[12rem]"
          />
        </div>
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Write the idea, definition, or reminder…"
          aria-label="Study note body"
          rows={3}
          className="field mt-2 w-full resize-y py-2 text-sm leading-relaxed"
        />
        <div className="mt-3 flex justify-end">
          <button
            type="submit"
            disabled={!body.trim()}
            className="btn-wine px-5 py-2 text-xs font-semibold"
          >
            Add to shelf
          </button>
        </div>
      </form>

      {notes.length > 0 && (
        <div
          className="fx-stagger mb-4 flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter study notes by subject"
        >
          {filters.map((filter) => {
            const active = activeFilterId === filter.id
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => {
                  setFilterId(filter.id)
                  cancelEdit()
                  setConfirmId(null)
                }}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all ${
                  active
                    ? 'bg-cream-100 text-wine-900 shadow-[0_10px_22px_-14px_rgba(0,0,0,0.8)]'
                    : 'border border-white/25 bg-white/10 text-cream-100/85 backdrop-blur-md hover:bg-white/20'
                }`}
              >
                {filter.color && (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: filter.color }}
                  />
                )}
                {filter.label}
                <span
                  className={`text-[10px] ${
                    active ? 'text-wine-500' : 'text-cream-200/60'
                  }`}
                >
                  {filter.count}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {filtered.length === 0 ? (
        <div
          className="fx-rise rounded-[1.75rem] border border-dashed border-white/25 bg-white/10 px-4 py-12 text-center backdrop-blur-sm"
          style={{ '--fx-delay': '120ms' }}
        >
          <p className="font-serif text-xl italic text-cream-100/90">
            {notes.length ? 'No notes in this subject yet.' : 'The shelf is empty.'}
          </p>
          <p className="mt-2 text-sm text-cream-200/70">
            {notes.length
              ? 'Capture one above and file it here.'
              : 'Capture the first thought above.'}
          </p>
        </div>
      ) : (
        <div className="fx-stagger grid grid-cols-1 items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((note, index) => {
            const subject = subjectById.get(note.subjectId)
            const editing = editingId === note.id
            const tone = PAPER_TONES[index % PAPER_TONES.length]
            const tilt = ((index % 3) - 1) * 0.7
            const label = noteLabel(note)

            return (
              <article
                key={note.id}
                className={`relative min-w-0 rounded-[1.25rem] border p-4 pt-5 shadow-[0_18px_34px_-24px_rgba(0,0,0,0.65)] transition-all hover:-translate-y-0.5 ${tone}`}
                style={{
                  transform: editing ? 'none' : `rotate(${tilt}deg)`,
                }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1.5 h-4 w-16 -translate-x-1/2 -rotate-1 rounded-sm bg-white/45"
                />

                {editing && editNote ? (
                  <form
                    onSubmit={(event) => saveEdit(event, note.id)}
                    className="space-y-2"
                  >
                    <input
                      value={editNote.title}
                      onChange={(event) =>
                        setEditNote((prev) => ({
                          ...prev,
                          title: event.target.value,
                        }))
                      }
                      placeholder="Title (optional)"
                      aria-label="Edit study note title"
                      maxLength={120}
                      className="field py-1.5 text-sm"
                    />
                    <textarea
                      value={editNote.body}
                      onChange={(event) =>
                        setEditNote((prev) => ({
                          ...prev,
                          body: event.target.value,
                        }))
                      }
                      aria-label="Edit study note body"
                      rows={5}
                      className="field resize-y py-1.5 text-sm leading-relaxed"
                    />
                    <SubjectSelect
                      subjects={subjects}
                      value={editNote.subjectId}
                      onChange={(next) =>
                        setEditNote((prev) => ({
                          ...prev,
                          subjectId: next,
                        }))
                      }
                      ariaLabel="Edit study note subject"
                      placeholder="No subject"
                      className="py-1.5 text-sm"
                    />
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="rounded-full px-3 py-1.5 text-[11px] font-medium text-wine-600 transition-colors hover:bg-white/60"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={!editNote.body.trim()}
                        className="btn-wine px-4 py-1.5 text-[11px] font-semibold"
                      >
                        Save note
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      {subject ? (
                        <SubjectChip subject={subject} />
                      ) : (
                        <span className="rounded-full border border-wine-600/15 bg-white/40 px-2 py-0.5 text-[10px] font-semibold text-wine-600">
                          General
                        </span>
                      )}
                      <div className="flex flex-shrink-0 items-center gap-0.5">
                        {confirmId === note.id ? (
                          <ConfirmButtons
                            onCancel={() => setConfirmId(null)}
                            onConfirm={() => {
                              deleteNote(note.id)
                              setConfirmId(null)
                              if (editingId === note.id) cancelEdit()
                            }}
                          />
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => startEdit(note)}
                              aria-label={`Edit study note ${label}`}
                              title="Edit note"
                              className={ICON_BTN}
                            >
                              <PencilIcon />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmId(note.id)}
                              aria-label={`Delete study note ${label}`}
                              title="Delete note"
                              className={DANGER_ICON_BTN}
                            >
                              <TrashIcon />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {note.title && (
                      <h3 className="mt-2 break-words font-serif text-lg font-semibold leading-snug text-wine-900">
                        {note.title}
                      </h3>
                    )}
                    <p className="mt-1.5 whitespace-pre-line break-words text-[13px] leading-relaxed text-wine-800">
                      {note.body}
                    </p>
                    <p className="mt-3 text-[9px] uppercase tracking-[0.16em] text-wine-500">
                      {note.updatedAt
                        ? `Edited ${formatStudyWhen(note.updatedAt)}`
                        : formatStudyWhen(note.createdAt)}
                    </p>
                  </>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
