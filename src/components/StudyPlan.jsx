import { useMemo, useState } from 'react'
import { todayStr } from '../hooks/useTasks'
import {
  SUBJECT_COLORS,
  SUBJECT_COLOR_IDS,
  daysUntil,
  examCountdownLabel,
  formatStudyDate,
  formatStudyDue,
  formatStudyMinutes,
} from '../lib/study'
import {
  CalendarPlusIcon,
  CheckIcon,
  CloseIcon,
  PencilIcon,
  TrashIcon,
} from './StudyHubIcons'
import {
  ConfirmButtons,
  DANGER_ICON_BTN,
  EmptyState,
  ICON_BTN,
  ProgressBar,
  SubjectChip,
  SubjectSelect,
} from './StudyBits'

const SMALL_INPUT =
  'field py-2 font-sans text-sm normal-case tracking-normal'

function ColorSwatches({ value, onChange, label }) {
  return (
    <div
      className="flex flex-wrap items-center gap-1.5"
      role="group"
      aria-label={label}
    >
      {SUBJECT_COLORS.map((entry) => (
        <button
          key={entry.id}
          type="button"
          onClick={() => onChange(entry.id)}
          aria-label={`${entry.label} color`}
          aria-pressed={value === entry.id}
          title={entry.label}
          className={`h-6 w-6 rounded-full border border-white/70 transition-transform ${
            value === entry.id
              ? 'scale-110 ring-2 ring-wine-600/50 ring-offset-1 ring-offset-cream-200'
              : 'hover:scale-105'
          }`}
          style={{ backgroundColor: entry.hex }}
        />
      ))}
    </div>
  )
}

function subjectPlural(count) {
  return count === 1 ? '' : 's'
}

export default function StudyPlan({
  subjects,
  tasks,
  overview,
  addSubject,
  updateSubject,
  deleteSubject,
  addTask,
  toggleTask,
  deleteTask,
  onAddAgendaTask,
  onNavigate,
}) {
  const today = todayStr()
  const currentYear = String(new Date().getFullYear())

  const [name, setName] = useState('')
  const [color, setColor] = useState(SUBJECT_COLOR_IDS[0])
  const [target, setTarget] = useState('3')
  const [examDate, setExamDate] = useState('')
  const [examTitle, setExamTitle] = useState('')

  const [editingSubjectId, setEditingSubjectId] = useState(null)
  const [editSubject, setEditSubject] = useState(null)
  const [confirmSubjectId, setConfirmSubjectId] = useState(null)

  const [taskTitle, setTaskTitle] = useState('')
  const [taskSubject, setTaskSubject] = useState('')
  const [taskDue, setTaskDue] = useState('')
  const [confirmTaskId, setConfirmTaskId] = useState(null)
  const [sent, setSent] = useState(null)

  const subjectById = useMemo(
    () => new Map(subjects.map((subject) => [subject.id, subject])),
    [subjects]
  )

  const progressById = useMemo(
    () => new Map(overview.bySubject.map((row) => [row.id, row])),
    [overview.bySubject]
  )

  const targetTotal = subjects.reduce(
    (sum, subject) => sum + subject.targetSessions,
    0
  )
  const doneTotal = overview.bySubject.reduce(
    (sum, row) => sum + row.sessions,
    0
  )
  const weekLabel = `${formatStudyDate(overview.weekStart)} – ${formatStudyDate(
    overview.weekEnd
  )}`

  const openTaskCount = tasks.filter((task) => !task.done).length
  const doneTaskCount = tasks.length - openTaskCount

  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1
      if (a.done) {
        return String(b.completedAt ?? b.createdAt).localeCompare(
          String(a.completedAt ?? a.createdAt)
        )
      }
      const aDue = a.dueDate ?? '9999-12-31'
      const bDue = b.dueDate ?? '9999-12-31'
      if (aDue !== bDue) return aDue < bDue ? -1 : 1
      return String(b.createdAt).localeCompare(String(a.createdAt))
    })
  }, [tasks])

  function submitSubject(event) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    addSubject({
      name: trimmed,
      color,
      targetSessions: Number(target) || 3,
      examDate: examDate || null,
      examTitle: examTitle.trim(),
    })
    setName('')
    setColor(SUBJECT_COLOR_IDS[0])
    setTarget('3')
    setExamDate('')
    setExamTitle('')
  }

  function startEditSubject(subject) {
    setEditingSubjectId(subject.id)
    setEditSubject({
      name: subject.name,
      color: subject.color,
      targetSessions: String(subject.targetSessions),
      examDate: subject.examDate ?? '',
      examTitle: subject.examTitle ?? '',
    })
    setConfirmSubjectId(null)
  }

  function cancelEditSubject() {
    setEditingSubjectId(null)
    setEditSubject(null)
  }

  function saveEditSubject(event) {
    event.preventDefault()
    if (!editSubject || !editSubject.name.trim()) return
    updateSubject(editingSubjectId, {
      name: editSubject.name,
      color: editSubject.color,
      targetSessions: Number(editSubject.targetSessions) || 3,
      examDate: editSubject.examDate || null,
      examTitle: editSubject.examTitle,
    })
    cancelEditSubject()
  }

  function removeSubject(id) {
    deleteSubject(id)
    setConfirmSubjectId(null)
    if (editingSubjectId === id) cancelEditSubject()
    if (taskSubject === id) setTaskSubject('')
  }

  function submitTask(event) {
    event.preventDefault()
    const trimmed = taskTitle.trim()
    if (!trimmed) return
    addTask({
      title: trimmed,
      subjectId: subjectById.has(taskSubject) ? taskSubject : '',
      dueDate: taskDue || null,
    })
    setTaskTitle('')
    setTaskSubject('')
    setTaskDue('')
    setSent(null)
  }

  function sendToAgenda(task) {
    const subject = subjectById.get(task.subjectId)
    onAddAgendaTask?.({
      title: subject ? `${subject.name}: ${task.title}` : task.title,
      notes: 'From Study Hub',
      dueDate: task.dueDate || null,
      startTime: null,
      endTime: null,
      priority: 'none',
      recurrence: 'none',
    })
    setSent({ id: task.id, title: task.title })
  }

  return (
    <div>
      <section className="glass fx-stagger mb-5 rounded-[1.75rem] p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-wine-600">
              This week
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold leading-tight text-wine-900">
              {subjects.length
                ? `${doneTotal} of ${targetTotal} session${subjectPlural(
                    targetTotal
                  )}`
                : 'A fresh week'}
            </h2>
            <p className="mt-1 text-xs text-wine-600">
              {weekLabel} · {formatStudyMinutes(overview.weekMinutes)} focused
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/40 px-3 py-1.5 text-[11px] font-semibold text-wine-700">
            <span className="h-1.5 w-1.5 rounded-full bg-wine-500" />
            {overview.weekSessions} session
            {subjectPlural(overview.weekSessions)}
          </span>
        </div>

        {subjects.length > 0 ? (
          <>
            <ProgressBar
              className="mt-4"
              value={doneTotal}
              max={Math.max(targetTotal, doneTotal, 1)}
            />
            <p className="mt-2 text-[10px] text-wine-500">
              Focused minutes count toward a subject when you pick it in Focus.
            </p>
          </>
        ) : (
          <p className="mt-3 max-w-xl text-xs leading-relaxed text-wine-600">
            Add a subject below to set weekly session goals, then choose it in
            Focus to fill the bar.
          </p>
        )}

        {overview.exams.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {overview.exams.slice(0, 4).map((exam) => (
              <span
                key={exam.subjectId}
                className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/60 bg-white/40 px-2.5 py-1 text-[11px] font-medium text-wine-700"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 flex-shrink-0 rounded-full"
                  style={{ backgroundColor: exam.color.hex }}
                />
                <span className="font-semibold text-wine-900">
                  {examCountdownLabel(exam.days)}
                </span>
                <span className="truncate">
                  {exam.title} · {exam.subjectName}
                </span>
              </span>
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        <section className="glass fx-stagger min-w-0 rounded-[1.75rem] p-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl font-semibold leading-none text-wine-900">
                Subjects
              </h2>
              <p className="mt-1.5 text-xs text-wine-700">
                Colors, weekly targets and exam dates.
              </p>
            </div>
            {subjects.length > 0 && (
              <span className="rounded-full border border-white/60 bg-white/40 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-wine-700">
                {subjects.length} subject{subjectPlural(subjects.length)}
              </span>
            )}
          </div>

          <form
            onSubmit={submitSubject}
            className="mt-4 rounded-2xl border border-white/60 bg-white/30 p-3.5"
          >
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Subject name"
                aria-label="Subject name"
                maxLength={80}
                className="field min-w-0 flex-1 py-2 text-sm"
              />
              <label className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-wine-600">
                Per week
                <input
                  type="number"
                  min="1"
                  max="14"
                  value={target}
                  onChange={(event) => setTarget(event.target.value)}
                  aria-label="Weekly session target"
                  className="field w-16 py-2 text-center font-sans text-sm tracking-normal"
                />
              </label>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-wine-600">
                Color
              </span>
              <ColorSwatches
                value={color}
                onChange={setColor}
                label="Subject color"
              />
            </div>

            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-wine-600">
                Exam date (optional)
                <input
                  type="date"
                  value={examDate}
                  onChange={(event) => setExamDate(event.target.value)}
                  aria-label="Exam date"
                  className={SMALL_INPUT}
                />
              </label>
              <label className="flex flex-col gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-wine-600">
                Exam title (optional)
                <input
                  value={examTitle}
                  onChange={(event) => setExamTitle(event.target.value)}
                  placeholder="Midterm, final…"
                  aria-label="Exam title"
                  maxLength={80}
                  className="field py-2 text-sm"
                />
              </label>
            </div>

            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                disabled={!name.trim()}
                className="btn-wine px-5 py-2 text-xs font-semibold"
              >
                Add subject
              </button>
            </div>
          </form>

          {subjects.length === 0 ? (
            <EmptyState
              className="mt-4"
              title="No subjects yet."
              hint="Add one above to shape your week."
            />
          ) : (
            <ul className="fx-stagger mt-4 space-y-2.5">
              {subjects.map((subject) => {
                const tone = SUBJECT_COLORS.find(
                  (entry) => entry.id === subject.color
                ) ?? SUBJECT_COLORS[0]
                const summary = progressById.get(subject.id) ?? {
                  sessions: 0,
                  minutes: 0,
                }
                const editing = editingSubjectId === subject.id
                const examDays = subject.examDate
                  ? daysUntil(subject.examDate, today)
                  : null
                const examYear =
                  subject.examDate &&
                  !subject.examDate.startsWith(`${currentYear}-`)

                return (
                  <li
                    key={subject.id}
                    className="rounded-2xl border border-white/60 bg-white/35 p-3.5"
                    style={{
                      borderLeftColor: tone.hex,
                      borderLeftWidth: '3px',
                    }}
                  >
                    {editing && editSubject ? (
                      <form onSubmit={saveEditSubject} className="space-y-2.5">
                        <input
                          value={editSubject.name}
                          onChange={(event) =>
                            setEditSubject((prev) => ({
                              ...prev,
                              name: event.target.value,
                            }))
                          }
                          aria-label="Edit subject name"
                          maxLength={80}
                          className="field py-2 text-sm"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <ColorSwatches
                            value={editSubject.color}
                            onChange={(next) =>
                              setEditSubject((prev) => ({
                                ...prev,
                                color: next,
                              }))
                            }
                            label="Edit subject color"
                          />
                          <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-wine-600">
                            Target
                            <input
                              type="number"
                              min="1"
                              max="14"
                              value={editSubject.targetSessions}
                              onChange={(event) =>
                                setEditSubject((prev) => ({
                                  ...prev,
                                  targetSessions: event.target.value,
                                }))
                              }
                              aria-label="Edit weekly session target"
                              className="field w-16 py-1.5 text-center font-sans text-sm tracking-normal"
                            />
                          </label>
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <label className="flex flex-col gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-wine-600">
                            Exam date
                            <input
                              type="date"
                              value={editSubject.examDate}
                              onChange={(event) =>
                                setEditSubject((prev) => ({
                                  ...prev,
                                  examDate: event.target.value,
                                }))
                              }
                              aria-label="Edit exam date"
                              className="field py-1.5 font-sans text-sm normal-case tracking-normal"
                            />
                          </label>
                          <label className="flex flex-col gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-wine-600">
                            Exam title
                            <input
                              value={editSubject.examTitle}
                              onChange={(event) =>
                                setEditSubject((prev) => ({
                                  ...prev,
                                  examTitle: event.target.value,
                                }))
                              }
                              placeholder="Optional"
                              aria-label="Edit exam title"
                              maxLength={80}
                              className="field py-1.5 text-sm"
                            />
                          </label>
                        </div>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={cancelEditSubject}
                            className="rounded-full px-3 py-1.5 text-[11px] font-medium text-wine-600 transition-colors hover:bg-white/60"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={!editSubject.name.trim()}
                            className="btn-wine px-4 py-1.5 text-[11px] font-semibold"
                          >
                            Save subject
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                aria-hidden="true"
                                className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                                style={{ backgroundColor: tone.hex }}
                              />
                              <h3 className="truncate font-serif text-lg font-semibold leading-tight text-wine-900">
                                {subject.name}
                              </h3>
                            </div>
                            <p className="mt-1 text-[11px] text-wine-600">
                              {summary.sessions} / {subject.targetSessions}{' '}
                              session
                              {subject.targetSessions === 1 ? '' : 's'} this
                              week · {formatStudyMinutes(summary.minutes)}
                            </p>
                          </div>
                          <div className="flex flex-shrink-0 items-center gap-0.5">
                            {confirmSubjectId === subject.id ? (
                              <ConfirmButtons
                                onCancel={() => setConfirmSubjectId(null)}
                                onConfirm={() => removeSubject(subject.id)}
                              />
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => startEditSubject(subject)}
                                  aria-label={`Edit subject ${subject.name}`}
                                  title="Edit subject"
                                  className={ICON_BTN}
                                >
                                  <PencilIcon />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmSubjectId(subject.id)
                                  }
                                  aria-label={`Delete subject ${subject.name}`}
                                  title="Delete subject and its tasks, cards and notes"
                                  className={DANGER_ICON_BTN}
                                >
                                  <TrashIcon />
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        <ProgressBar
                          className="mt-2.5"
                          value={summary.sessions}
                          max={subject.targetSessions}
                          color={tone.hex}
                        />

                        {subject.examDate && (
                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                examDays !== null &&
                                examDays >= 0 &&
                                examDays <= 3
                                  ? 'bg-wine-700 text-cream-100'
                                  : 'border border-wine-600/15 bg-wine-600/10 text-wine-700'
                              }`}
                            >
                              {examDays !== null && examDays >= 0
                                ? examCountdownLabel(examDays)
                                : 'Past'}
                            </span>
                            <span className="text-wine-600">
                              {subject.examTitle || 'Exam'} ·{' '}
                              {formatStudyDate(subject.examDate, {
                                year: Boolean(examYear),
                              })}
                            </span>
                          </div>
                        )}
                      </>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="glass fx-stagger min-w-0 rounded-[1.75rem] p-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl font-semibold leading-none text-wine-900">
                Study tasks
              </h2>
              <p className="mt-1.5 text-xs text-wine-700">
                {openTaskCount} open
                {doneTaskCount > 0
                  ? ` · ${doneTaskCount} done`
                  : ' · small steps for class'}
              </p>
            </div>
          </div>

          <form
            onSubmit={submitTask}
            className="mt-4 space-y-2 rounded-2xl border border-white/60 bg-white/30 p-3.5"
          >
            <input
              value={taskTitle}
              onChange={(event) => setTaskTitle(event.target.value)}
              placeholder="What needs doing?"
              aria-label="Study task title"
              maxLength={160}
              className="field py-2 text-sm"
            />
            <div className="flex flex-wrap items-center gap-2">
              <SubjectSelect
                subjects={subjects}
                value={taskSubject}
                onChange={setTaskSubject}
                ariaLabel="Study task subject"
                placeholder="No subject"
                className="min-w-[8rem] flex-1 py-2 text-sm"
              />
              <input
                type="date"
                value={taskDue}
                onChange={(event) => setTaskDue(event.target.value)}
                aria-label="Study task due date"
                className="field w-auto py-2 text-sm"
              />
              <button
                type="submit"
                disabled={!taskTitle.trim()}
                className="btn-wine px-4 py-2 text-xs font-semibold"
              >
                Add task
              </button>
            </div>
          </form>

          {sent && (
            <div className="fx-rise mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/60 bg-white/40 px-3 py-2 text-[11px] text-wine-700">
              <span className="min-w-0">
                Added “{sent.title}” to your agenda.
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onNavigate?.('agenda')}
                  className="rounded-full border border-white/60 bg-white/40 px-2.5 py-1 font-semibold text-wine-800 transition-colors hover:bg-white/70"
                >
                  Open agenda
                </button>
                <button
                  type="button"
                  onClick={() => setSent(null)}
                  aria-label="Dismiss agenda notice"
                  className="rounded-full p-1 text-wine-500 transition-colors hover:bg-white/60 hover:text-wine-800"
                >
                  <CloseIcon />
                </button>
              </div>
            </div>
          )}

          {sortedTasks.length === 0 ? (
            <EmptyState
              className="mt-4"
              title="No study tasks yet."
              hint="Add the next small thing above."
            />
          ) : (
            <ul className="fx-stagger mt-4 space-y-2">
              {sortedTasks.map((task) => {
                const subject = subjectById.get(task.subjectId)
                const overdue =
                  !task.done &&
                  Boolean(task.dueDate) &&
                  task.dueDate < today
                const confirming = confirmTaskId === task.id

                return (
                  <li
                    key={task.id}
                    className={`flex items-start gap-2.5 rounded-2xl border border-white/60 bg-white/35 px-3 py-2.5 ${
                      task.done ? 'opacity-70' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      aria-label={
                        task.done
                          ? `Mark ${task.title} open`
                          : `Mark ${task.title} done`
                      }
                      aria-pressed={task.done}
                      className={`mt-0.5 flex h-[18px] w-[18px] flex-shrink-0 items-center justify-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50 ${
                        task.done
                          ? 'border-wine-700 bg-wine-700 text-cream-100'
                          : 'border-wine-500/40 bg-white/40 text-transparent hover:border-wine-600 hover:bg-white/70'
                      }`}
                    >
                      <CheckIcon />
                    </button>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`break-words text-xs font-medium leading-relaxed text-wine-900 ${
                          task.done ? 'line-through' : ''
                        }`}
                      >
                        {task.title}
                      </p>
                      {(subject || task.dueDate) && (
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          {subject && <SubjectChip subject={subject} />}
                          {task.dueDate && (
                            <span
                              className={`text-[10px] font-medium ${
                                overdue ? 'text-red-700' : 'text-wine-500'
                              }`}
                            >
                              {overdue ? 'Overdue · ' : 'Due '}
                              {formatStudyDue(task.dueDate, today)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-shrink-0 items-center gap-0.5">
                      {!task.done && (
                        <button
                          type="button"
                          onClick={() => sendToAgenda(task)}
                          aria-label={`Send ${task.title} to agenda`}
                          title="Send to agenda"
                          className={ICON_BTN}
                        >
                          <CalendarPlusIcon />
                        </button>
                      )}
                      {confirming ? (
                        <ConfirmButtons
                          onCancel={() => setConfirmTaskId(null)}
                          onConfirm={() => {
                            deleteTask(task.id)
                            setConfirmTaskId(null)
                          }}
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmTaskId(task.id)}
                          aria-label={`Delete study task ${task.title}`}
                          title="Delete task"
                          className={DANGER_ICON_BTN}
                        >
                          <TrashIcon />
                        </button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
