import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  isOverdue,
  parseDateKey,
  sortTasks,
  todayStr,
  useTasks,
} from './hooks/useTasks'
import { useNotes } from './hooks/useNotes'
import { useGallery } from './hooks/useGallery'
import { useFocusSessions } from './hooks/useFocusSessions'
import { useStudyHub } from './hooks/useStudyHub'
import { useQuotes } from './hooks/useQuotes'
import { useTrash } from './hooks/useTrash'
import { useProfile } from './hooks/useProfile'
import Calendar from './components/Calendar'
import WeekTimeline from './components/WeekTimeline'
import NextUp from './components/NextUp'
import TaskForm from './components/TaskForm'
import TaskItem from './components/TaskItem'
import DayView from './components/DayView'
import SideDock from './components/SideDock'
import AiAssistant from './components/AiAssistant'
import FloatingStoiz from './components/FloatingStoiz'
import TopBar from './components/TopBar'
import BootScreen from './components/BootScreen'
import Hero from './components/Hero'
import NotesBoard from './components/NotesBoard'
import Journal from './components/Journal'
import Motivation from './components/Motivation'
import KeepPanel from './components/KeepPanel'
import SyncPanel from './components/SyncPanel'
import Profile from './components/Profile'
import Analytics from './components/Analytics'
import StudyHub from './components/StudyHub'
import Admin from './components/Admin'
import DailyNote from './components/DailyNote'
import AlarmRinging from './components/AlarmRinging'
import ReminderBell from './components/ReminderBell'
import ReminderPanel from './components/ReminderPanel'
import ReminderToast from './components/ReminderToast'
import IdleClock from './components/IdleClock'
import useCloudSync from './hooks/useCloudSync'
import useAdmin from './hooks/useAdmin'
import { useFocusTimer } from './hooks/useFocusTimer'
import { useAlarmClock } from './hooks/useAlarmClock'
import { useTaskReminders } from './hooks/useTaskReminders'
import { useIdleClock } from './hooks/useIdleClock'
import { ProfileContext } from './lib/profileContext'
import { applyAccent } from './lib/accent'

const VIEWS = [
  'home',
  'agenda',
  'notes',
  'motivation',
  'study',
  'insights',
  'profile',
  'admin',
]

// Longest card-content cascade (stagger cap + rise) is ~1s; keep the
// playback window a touch longer so every animation finishes cleanly.
const FX_RUN_MS = 1300

// Device-local flags for the once-a-day note shown after the boot screen.
// `...-day` marks the day as read (set only when the note is dismissed);
// `...-pending` remembers the note while it is still being read, so a
// reload brings the same note back instead of silently skipping it.
const DAILY_NOTE_DAY_KEY = 'agenda-daily-note-day'
const DAILY_NOTE_PENDING_KEY = 'agenda-daily-note-pending'
// Marks a `...-day` value written by the fixed flow (counts only on Continue).
// Older builds wrote the date the moment the note appeared, before a sync
// reload could swallow it, so those dates are not trusted as "already read".
const DAILY_NOTE_VERSION_KEY = 'agenda-daily-note-version'
const DAILY_NOTE_VERSION = '2'

function readDailyState() {
  const day = todayStr()
  try {
    if (
      localStorage.getItem(DAILY_NOTE_DAY_KEY) === day &&
      localStorage.getItem(DAILY_NOTE_VERSION_KEY) === DAILY_NOTE_VERSION
    ) {
      return { day, phase: 'done', quote: null }
    }
    const raw = localStorage.getItem(DAILY_NOTE_PENDING_KEY)
    if (raw) {
      const pending = JSON.parse(raw)
      if (
        pending &&
        pending.day === day &&
        pending.quote &&
        typeof pending.quote.text === 'string'
      ) {
        return {
          day,
          phase: 'pending',
          quote: {
            id: pending.quote.id,
            text: pending.quote.text,
            author: pending.quote.author,
          },
        }
      }
    }
  } catch {
    // Storage unavailable: fall through and decide again this open.
  }
  return { day, phase: 'due', quote: null }
}

// Main view shell. It remounts on every section change; `fx-run` switches
// on just for that mount so inner card animations play once, and later
// in-section updates or hovers stay completely still.
function ViewShell({ viewKey, booting, dimension = null, skipFx = false, children }) {
  const [running, setRunning] = useState(false)
  // The shell remounts per view, so the first dimension value is the whole
  // story; later renders must not restart or cancel the slide.
  const [entryDimension] = useState(dimension)
  // The shell remounts per view, so the first skipFx value is the whole story;
  // later renders must not restart or cancel the entrance animations.
  const [skipOnce] = useState(skipFx)

  useLayoutEffect(() => {
    if (booting || skipOnce) {
      setRunning(false)
      return undefined
    }
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setRunning(false)
      return undefined
    }
    setRunning(true)
    const timer = window.setTimeout(() => setRunning(false), FX_RUN_MS)
    return () => window.clearTimeout(timer)
  }, [viewKey, booting, skipOnce])

  return (
    <main
      className={`${
        booting
          ? 'opacity-0'
          : entryDimension
            ? `dimension-enter dimension-from-${entryDimension}`
            : 'view-enter'
      } ${running ? 'fx-run' : ''}`}
    >
      {children}
    </main>
  )
}

// The top bar belongs to the main page, so it rides the same slide when
// coming home from Study Hub. It unmounts inside Study Hub, which means the
// first dimension value on this mount is all it needs to freeze.
function EntryTopBar({ dimension, children }) {
  const [entryDimension] = useState(dimension)
  return (
    <div
      className={
        entryDimension
          ? `dimension-enter dimension-from-${entryDimension}`
          : undefined
      }
    >
      {children}
    </div>
  )
}

function viewFromHash() {
  if (typeof window === 'undefined') return 'home'
  const hash = window.location.hash.replace('#', '')
  // The old Focus timer link now opens Study Hub's Focus tab.
  if (hash === 'focus') return 'study'
  return VIEWS.includes(hash) ? hash : 'home'
}

function hashWithoutLegacyFocus() {
  if (window.location.hash !== '#focus') return
  window.history.replaceState(
    null,
    '',
    `${window.location.pathname}${window.location.search}#study`
  )
}

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'today', label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'done', label: 'Done' },
]

const PANEL_TITLES = {
  all: 'All tasks',
  today: 'Due today',
  upcoming: 'Upcoming',
  overdue: 'Overdue',
  done: 'Completed',
}

const EMPTY_STATES = {
  all: 'No tasks yet. Add one above.',
  today: 'Nothing due today. Enjoy the calm.',
  upcoming: 'Nothing coming up.',
  overdue: 'Nothing overdue.',
  done: 'Nothing completed yet.',
}

function formatLongDate(key) {
  return parseDateKey(key).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

export default function App() {
  const {
    tasks: allTasks,
    addTask,
    updateTask,
    toggleTask,
    markMissed,
    deleteTask,
    restoreTask,
    setTaskArchived,
    clearCompleted,
  } = useTasks()

  const tasks = useMemo(() => allTasks.filter((t) => !t.archived), [allTasks])
  const archivedTasks = useMemo(
    () => allTasks.filter((t) => t.archived),
    [allTasks]
  )

  const now = new Date()
  const [view, setView] = useState(viewFromHash)
  // Crossing between the main app and Study Hub is a dimension switch, not a
  // plain section change: the new page slides in from its own edge, so no
  // loading screen sits between the two. The direction is read during the
  // first render, before the ref catches up, and ViewShell freezes it for the
  // life of that mount so the slide never restarts.
  const prevViewRef = useRef(view)
  const dimension =
    prevViewRef.current === view
      ? null
      : view === 'study'
        ? 'top'
        : prevViewRef.current === 'study'
          ? 'bottom'
          : null
  const crossingNow = dimension !== null
  useLayoutEffect(() => {
    prevViewRef.current = view
  }, [view])
  // Remembers which board inside the merged Notes & Motivation section was
  // open last, so the single dock button returns there.
  const [journalTab, setJournalTab] = useState(() =>
    viewFromHash() === 'motivation' ? 'motivation' : 'notes'
  )
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [selectedDate, setSelectedDate] = useState(null)
  const [dayView, setDayView] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [tab, setTab] = useState('all')
  const [railOpen, setRailOpen] = useState(false)
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [queued, setQueued] = useState(null)
  const [booting, setBooting] = useState(true)
  const [daily, setDaily] = useState(readDailyState)
  const [dailyNote, setDailyNote] = useState(null)
  const [keepOpen, setKeepOpen] = useState(false)
  const [remindersOpen, setRemindersOpen] = useState(false)
  const [stoizHidden, setStoizHidden] = useState(() => {
    try {
      return localStorage.getItem('agenda-stoiz-hidden') === '1'
    } catch {
      return false
    }
  })

  function toggleStoiz() {
    const next = !stoizHidden
    setStoizHidden(next)
    try {
      localStorage.setItem('agenda-stoiz-hidden', next ? '1' : '0')
    } catch {
      // ignore private-mode storage errors
    }
  }

  const {
    notes: allNotes,
    addNote,
    updateNote,
    deleteNote,
    togglePin,
    setNoteArchived,
    restoreNote,
  } = useNotes()
  const notes = useMemo(() => allNotes.filter((n) => !n.archived), [allNotes])
  const archivedNotes = useMemo(
    () => allNotes.filter((n) => n.archived),
    [allNotes]
  )
  const { images, addImage, updateCaption, deleteImage, error: galleryError } =
    useGallery()
  const { sessions, addSession } = useFocusSessions()
  const study = useStudyHub()

  const focusTargets = useMemo(() => {
    const subjectById = new Map(
      study.subjects.map((subject) => [subject.id, subject])
    )
    const targets = tasks
      .filter((task) => !task.completed)
      .map((task) => ({
        id: task.id,
        kind: 'task',
        title: task.title,
        completed: false,
      }))
    study.tasks
      .filter((task) => !task.done)
      .forEach((task) => {
        const subject = subjectById.get(task.subjectId)
        targets.push({
          id: `study:${task.id}`,
          kind: 'study',
          title: subject ? `${subject.name}: ${task.title}` : task.title,
          subjectId: subject?.id ?? null,
          subjectName: subject?.name ?? '',
          completed: false,
        })
      })
    study.subjects.forEach((subject) => {
      targets.push({
        id: `subject:${subject.id}`,
        kind: 'subject',
        title: `Study ${subject.name}`,
        subjectId: subject.id,
        subjectName: subject.name,
        completed: false,
      })
    })
    return targets
  }, [tasks, study.subjects, study.tasks])

  const focusTimer = useFocusTimer({ addSession, tasks: focusTargets })
  const alarm = useAlarmClock()
  const idleClock = useIdleClock({
    suppressed: booting || Boolean(dailyNote) || alarm.ringing,
  })
  const reminders = useTaskReminders({ tasks })
  const { quotes, addQuote, removeQuote, resetQuotes, hiddenCount } = useQuotes()
  const trash = useTrash()
  const {
    profile,
    updateProfile,
    clearProfile,
    error: profileError,
  } = useProfile()
  // Cloud sync waits while the daily note is due or being read. Its reloads
  // must never interrupt the note or swallow it before the user reads it.
  const dailyNoteHold = daily.phase !== 'done' && daily.phase !== 'skipped'
  const sync = useCloudSync({ hold: dailyNoteHold })
  const admin = useAdmin(sync.session)
  const [syncOpen, setSyncOpen] = useState(false)

  useEffect(() => {
    applyAccent(profile.accent)
  }, [profile.accent])

  // One floating note from the motivation wall greets the user right after
  // the boot screen, at most once per day. The pick is saved as pending
  // until the user continues with it, so a reload mid-read restores it.
  useEffect(() => {
    if (booting) return
    if (
      daily.phase === 'done' ||
      daily.phase === 'skipped' ||
      daily.phase === 'showing'
    ) {
      return
    }
    if (daily.phase === 'pending') {
      if (!daily.quote) return
      setDailyNote(daily.quote)
      setDaily((prev) => ({ ...prev, phase: 'showing' }))
      return
    }
    if (daily.phase !== 'due') return
    if (quotes.length === 0) {
      setDaily((prev) => ({ ...prev, phase: 'skipped' }))
      return
    }
    const pick = quotes[Math.floor(Math.random() * quotes.length)]
    const quote = { id: pick.id, text: pick.text, author: pick.author }
    try {
      localStorage.setItem(
        DAILY_NOTE_PENDING_KEY,
        JSON.stringify({ day: daily.day, quote })
      )
    } catch {
      // ignore storage errors
    }
    setDailyNote(quote)
    setDaily((prev) => ({ ...prev, phase: 'showing', quote }))
  }, [booting, daily, quotes])

  function finishDailyNote() {
    setDailyNote(null)
    if (daily.phase !== 'showing' && daily.phase !== 'pending') return
    try {
      localStorage.setItem(DAILY_NOTE_DAY_KEY, daily.day)
      localStorage.setItem(DAILY_NOTE_VERSION_KEY, DAILY_NOTE_VERSION)
      localStorage.removeItem(DAILY_NOTE_PENDING_KEY)
    } catch {
      // ignore storage errors
    }
    setDaily((prev) => ({ ...prev, phase: 'done', quote: null }))
  }

  useEffect(() => {
    if (typeof window !== 'undefined') hashWithoutLegacyFocus()
  }, [])

  useEffect(() => {
    function onHashChange() {
      const hash = window.location.hash.replace('#', '')
      const next = viewFromHash()
      setView(next)
      if (hash === 'focus') hashWithoutLegacyFocus()
      if (next === 'notes' || next === 'motivation') setJournalTab(next)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  // Clicking a system notification asks the service worker to focus this
  // window and post a message; bring the agenda forward when that arrives.
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      return undefined
    }
    function onMessage(event) {
      if (event.data?.type !== 'OPEN_AGENDA') return
      setDayView(null)
      setRemindersOpen(false)
      setView('agenda')
      if (window.location.hash !== '#agenda') {
        window.location.hash = 'agenda'
      }
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    navigator.serviceWorker.addEventListener('message', onMessage)
    return () =>
      navigator.serviceWorker.removeEventListener('message', onMessage)
  }, [])

  // The admin page is only for accounts the database confirms as admins.
  // Anyone else who lands on #admin (or signs out while there) is quietly
  // sent back home without ever seeing admin markup.
  const authPending = sync.configured && sync.status === 'loading'
  const adminPending = Boolean(sync.session) && admin.checking

  useEffect(() => {
    if (view !== 'admin') return
    const signedOut = !sync.session && !authPending
    const notAdmin =
      Boolean(sync.session) && !adminPending && !admin.isAdmin
    if (!signedOut && !notAdmin) return
    setView('home')
    if (typeof window !== 'undefined') {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      )
    }
  }, [view, sync.session, authPending, adminPending, admin.isAdmin])

  function navigate(next) {
    // The dock's Notes & Motivation entry reopens whichever board was last
    // open; the in-section switch calls navigate('notes' | 'motivation')
    // directly. The old #focus route opens Study Hub.
    const target =
      next === 'focus' ? 'study' : next === 'journal' ? journalTab : next
    if (target === 'notes' || target === 'motivation') setJournalTab(target)
    setView(target)
    if (typeof window !== 'undefined') {
      window.location.hash = target === 'home' ? '' : target
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  function toggleFocusTarget(id) {
    if (typeof id !== 'string' || id.startsWith('subject:')) return
    if (id.startsWith('study:')) {
      study.toggleTask(id.slice('study:'.length))
      return
    }
    toggleTask(id)
  }

  const today = todayStr()

  const counts = useMemo(
    () => ({
      all: tasks.length,
      today: tasks.filter((t) => !t.completed && t.dueDate === today).length,
      upcoming: tasks.filter(
        (t) => !t.completed && t.dueDate && t.dueDate > today
      ).length,
      overdue: tasks.filter(isOverdue).length,
      done: tasks.filter((t) => t.completed).length,
    }),
    [tasks, today]
  )

  const visibleTasks = useMemo(() => {
    const sorted = [...tasks].sort(sortTasks)
    if (selectedDate) return sorted.filter((t) => t.dueDate === selectedDate)

    switch (tab) {
      case 'today':
        return sorted.filter((t) => !t.completed && t.dueDate === today)
      case 'upcoming':
        return sorted.filter(
          (t) => !t.completed && t.dueDate && t.dueDate > today
        )
      case 'overdue':
        return sorted.filter(isOverdue)
      case 'done':
        return sorted.filter((t) => t.completed)
      default:
        return sorted
    }
  }, [tasks, selectedDate, tab, today])

  const editingTask = tasks.find((t) => t.id === editingId) ?? null

  function selectDate(key) {
    const date = parseDateKey(key)
    setYear(date.getFullYear())
    setMonth(date.getMonth())
    setSelectedDate(key)
    setDayView(key)
    setEditingId(null)
    setTab('all')
  }

  function startNewTask() {
    navigate('agenda')
    setDayView(null)
    setEditingId(null)
    setSelectedDate(null)
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        document.querySelector('input[aria-label="Task title"]')?.focus()
      }, 420)
    }
  }

  function openAssistantWith(text) {
    setAssistantOpen(true)
    if (text) setQueued({ id: Date.now(), text })
  }

  function changeMonth(offset) {
    const next = new Date(year, month + offset, 1)
    setYear(next.getFullYear())
    setMonth(next.getMonth())
    setSelectedDate(null)
    setEditingId(null)
  }

  function startEditing(task) {
    setEditingId(task.id)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  function trashTask(id) {
    const task = allTasks.find((t) => t.id === id)
    if (task) trash.sendToTrash('task', task)
    deleteTask(id)
  }

  function trashNote(id) {
    const note = allNotes.find((n) => n.id === id)
    if (note) trash.sendToTrash('note', note)
    deleteNote(id)
  }

  function clearCompletedToTrash() {
    allTasks
      .filter((t) => t.completed)
      .forEach((task) => trash.sendToTrash('task', task))
    clearCompleted()
  }

  function restoreFromTrash(entry) {
    if (entry.kind === 'task') restoreTask(entry.item)
    else restoreNote(entry.item)
    trash.removeEntry(entry.id)
  }

  function trashArchived(kind, item) {
    trash.sendToTrash(kind, item)
    if (kind === 'task') deleteTask(item.id)
    else deleteNote(item.id)
  }

  return (
    <ProfileContext.Provider value={profile}>
      <div className="relative min-h-screen overflow-clip text-wine-900">
      {/* Soft colour blooms behind the glass */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-24 -top-24 h-[20rem] w-[20rem] rounded-full bg-wine-400/35 blur-[100px] sm:-left-40 sm:-top-48 sm:h-[34rem] sm:w-[34rem] sm:bg-wine-400/30 sm:blur-[120px]" />
        <div className="absolute -right-20 top-[4%] h-[16rem] w-[16rem] rounded-full bg-cream-300/25 blur-[90px] sm:-right-32 sm:h-[28rem] sm:w-[28rem] sm:bg-cream-300/30 sm:blur-[110px]" />
        <div className="absolute -bottom-32 left-[10%] h-[22rem] w-[22rem] rounded-full bg-wine-500/40 blur-[110px] sm:-bottom-56 sm:h-[34rem] sm:w-[34rem] sm:bg-wine-500/35 sm:blur-[130px]" />
        <div className="absolute bottom-[8%] right-[8%] h-[14rem] w-[14rem] rounded-full bg-cream-200/20 blur-[80px] sm:right-[12%] sm:h-[22rem] sm:w-[22rem] sm:blur-[100px]" />
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-24 py-8 sm:py-12 md:pb-12">
        {view !== 'study' && (
          <EntryTopBar dimension={dimension}>
            <TopBar
              onHome={() => navigate('home')}
              onKeep={() => setKeepOpen(true)}
              keepCount={trash.entries.length}
              stoizHidden={stoizHidden}
              onToggleStoiz={toggleStoiz}
              syncStatus={sync.status}
              onSync={() => setSyncOpen(true)}
            />
          </EntryTopBar>
        )}

        <ViewShell
          key={view}
          viewKey={view}
          booting={booting}
          dimension={dimension}
          skipFx={crossingNow}
        >
        {view === 'home' && (
          <Hero
            tasks={tasks}
            notes={notes}
            images={images}
            sessions={sessions}
            quotes={quotes}
            name={profile.name}
            onNavigate={navigate}
            onToggle={toggleTask}
          />
        )}

        {view === 'agenda' && (
          <>
        <header className="fx-stagger mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.4em] text-cream-200/70">
              Agenda
            </p>
            <h1 className="font-serif text-4xl font-semibold leading-none tracking-tight text-cream-100 sm:text-5xl">
              Your day
            </h1>
            <p className="mt-3 text-sm text-cream-200/80">
              {new Date().toLocaleDateString(undefined, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ReminderBell
              enabled={reminders.enabled}
              open={remindersOpen}
              onClick={() => setRemindersOpen(true)}
            />
            <button
              type="button"
              onClick={() => {
                setTab('today')
                setSelectedDate(null)
              }}
              className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-cream-100/90 px-3.5 py-2 text-xs font-medium text-wine-800 shadow-[0_12px_30px_-16px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md transition-colors hover:bg-cream-50"
            >
              <span className="h-2 w-2 rounded-full bg-wine-600 shadow-[0_0_0_3px_rgba(117,22,46,0.12)]" />
              {counts.today} due today
            </button>
            {counts.overdue > 0 && (
              <button
                type="button"
                onClick={() => {
                  setTab('overdue')
                  setSelectedDate(null)
                }}
                className="inline-flex items-center gap-2 rounded-full border border-red-300/60 bg-red-100/70 px-3.5 py-2 text-xs font-semibold text-red-800 backdrop-blur-md transition-colors hover:bg-red-100"
              >
                <span className="h-2 w-2 rounded-full bg-red-500" />
                {counts.overdue} overdue
              </button>
            )}
          </div>
        </header>

        <NextUp tasks={tasks} />

        <TaskForm
          key={editingId ?? 'new'}
          onAdd={addTask}
          initial={editingTask}
          defaultDueDate={selectedDate}
          onSave={(data) => {
            updateTask(editingId, data)
            setEditingId(null)
          }}
          onCancel={() => setEditingId(null)}
        />

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div id="calendar" className="order-2 min-w-0 scroll-mt-4 lg:order-1">
            <Calendar
              year={year}
              month={month}
              tasks={tasks}
              selectedDate={selectedDate}
              onSelect={selectDate}
              onPrevMonth={() => changeMonth(-1)}
              onNextMonth={() => changeMonth(1)}
              onToday={() => selectDate(today)}
            />
            <WeekTimeline
              tasks={tasks}
              anchor={selectedDate || today}
              onSelectDate={selectDate}
            />
          </div>

          <section
            onMouseEnter={() => setRailOpen(true)}
            onMouseLeave={() => setRailOpen(false)}
            onFocus={() => setRailOpen(true)}
            onBlur={(event) => {
              const next = event.relatedTarget
              if (next && !event.currentTarget.contains(next)) {
                setRailOpen(false)
              }
            }}
            className={`glass order-1 rounded-[1.75rem] transition-[width] duration-300 lg:order-2 lg:sticky lg:top-6 lg:overflow-hidden ${
              railOpen ? 'lg:w-[23rem]' : 'lg:w-[4rem]'
            }`}
          >
            <button
              type="button"
              onClick={() => setRailOpen(true)}
              aria-label="Open the all tasks panel"
              className={`${
                railOpen ? 'hidden' : 'hidden lg:flex'
              } fx-stagger w-full flex-col items-center gap-3 py-5 text-wine-600 transition-colors hover:bg-white/30`}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-wine-600/10 text-wine-700">
                <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M3 4.5h10M3 8h10M3 11.5h6.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="[writing-mode:vertical-rl] text-[10px] font-semibold uppercase tracking-[0.24em]">
                All tasks
              </span>
              <span className="rounded-full bg-wine-600/10 px-2 py-0.5 text-[10px] font-semibold tabular-nums">
                {visibleTasks.length}
              </span>
              <span className="mt-2 text-wine-400">
                <svg className="h-3.5 w-3.5" viewBox="0 0 14 14" fill="none">
                  <path
                    d="M8.5 3.5L5 7l3.5 3.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>

            <div
              onClick={() => setRailOpen(true)}
              className={`lg:w-[23rem] ${
                railOpen
                  ? 'block'
                  : 'block lg:hidden lg:group-hover/tasks:block lg:group-focus-within/tasks:block'
              }`}
            >
            <div className="fx-stagger border-b border-white/50 p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="truncate font-serif text-xl font-semibold leading-tight text-wine-900">
                    {selectedDate
                      ? formatLongDate(selectedDate)
                      : PANEL_TITLES[tab]}
                  </h2>
                  <p className="mt-1 text-xs text-wine-700">
                    {visibleTasks.length} task
                    {visibleTasks.length === 1 ? '' : 's'}
                    {selectedDate &&
                      ` · ${visibleTasks.filter((t) => !t.completed).length} open`}
                  </p>
                </div>
                <div className="flex flex-shrink-0 items-center gap-1.5">
                  {selectedDate && (
                    <button
                      type="button"
                      onClick={() => setSelectedDate(null)}
                      className="rounded-full border border-white/70 bg-white/40 px-3 py-1.5 text-xs font-medium text-wine-700 backdrop-blur-md transition-colors hover:bg-white/70"
                    >
                      Clear
                    </button>
                  )}
                  {railOpen && (
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation()
                        setRailOpen(false)
                      }}
                      aria-label="Collapse the all tasks panel"
                      className="hidden rounded-full border border-white/70 bg-white/40 p-1.5 text-wine-600 transition-colors hover:bg-white/70 hover:text-wine-900 lg:block"
                    >
                      <svg className="h-3.5 w-3.5" viewBox="0 0 14 14" fill="none">
                        <path
                          d="M5.5 3.5L9 7l-3.5 3.5"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {!selectedDate && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {TABS.map(({ id, label }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setTab(id)
                        setEditingId(null)
                      }}
                      aria-pressed={tab === id}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                        tab === id
                          ? 'bg-gradient-to-b from-wine-600 to-wine-800 text-cream-100 shadow-[0_8px_18px_-8px_rgba(58,0,12,0.8),inset_0_1px_0_rgba(255,255,255,0.2)]'
                          : 'border border-white/60 bg-white/30 text-wine-700 hover:bg-white/60'
                      }`}
                    >
                      {label}
                      {counts[id] > 0 && (
                        <span
                          className={`text-[10px] ${
                            tab === id ? 'text-cream-200/80' : 'text-wine-500/70'
                          }`}
                        >
                          {counts[id]}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <ul className="fx-stagger scroll-wine max-h-[36rem] space-y-2.5 overflow-y-auto p-4">
              {visibleTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={toggleTask}
                  onMiss={markMissed}
                  onDelete={trashTask}
                  onEdit={startEditing}
                  onArchive={(id) => setTaskArchived(id, true)}
                />
              ))}

              {visibleTasks.length === 0 && (
                <li className="rounded-2xl border border-dashed border-wine-400/30 bg-white/15 px-4 py-12 text-center text-sm text-wine-600 backdrop-blur-sm">
                  {selectedDate
                    ? 'No tasks on this day.'
                    : EMPTY_STATES[tab]}
                </li>
              )}
            </ul>

            {counts.done > 0 && (
              <div className="fx-rise flex justify-end border-t border-white/50 px-5 py-3" style={{ '--fx-delay': '240ms' }}>
                <button
                  type="button"
                  onClick={clearCompletedToTrash}
                  className="text-xs font-medium text-wine-500 transition-colors hover:text-red-700"
                >
                  Clear completed ({counts.done})
                </button>
              </div>
            )}
            </div>
          </section>
        </div>
          </>
        )}

        {(view === 'notes' || view === 'motivation') && (
          <Journal
            tab={view}
            onSwitch={navigate}
            noteCount={notes.length}
            quoteCount={quotes.length}
            photoCount={images.length}
          >
            {view === 'notes' ? (
              <NotesBoard
                embedded
                notes={notes}
                addNote={addNote}
                updateNote={updateNote}
                deleteNote={trashNote}
                togglePin={togglePin}
                archiveNote={(id) => setNoteArchived(id, true)}
                onOrganize={(list) => list.forEach(addTask)}
                onNavigate={navigate}
              />
            ) : (
              <Motivation
                embedded
                images={images}
                addImage={addImage}
                updateCaption={updateCaption}
                deleteImage={deleteImage}
                error={galleryError}
                quotes={quotes}
                addQuote={addQuote}
                removeQuote={removeQuote}
                resetQuotes={resetQuotes}
                hiddenCount={hiddenCount}
              />
            )}
          </Journal>
        )}

        {view === 'study' && (
          <StudyHub
            sessions={sessions}
            timer={focusTimer}
            alarm={alarm}
            focusTasks={focusTargets}
            onToggleFocusTarget={toggleFocusTarget}
          />
        )}

        {view === 'insights' && (
          <Analytics
            tasks={allTasks}
            sessions={sessions}
            notes={notes}
            images={images}
            quotes={quotes}
          />
        )}

        {view === 'profile' && (
          <Profile
            profile={profile}
            onSave={updateProfile}
            onClear={clearProfile}
            error={profileError}
            idleClockEnabled={idleClock.enabled}
            onToggleIdleClock={idleClock.setEnabled}
          />
        )}

        {view === 'admin' && admin.isAdmin && (
          <Admin
            users={admin.users}
            currentEmail={sync.session?.user?.email ?? ''}
            loading={admin.loading}
            refreshing={admin.refreshing}
            error={admin.error}
            onRefresh={admin.refresh}
          />
        )}

        {view !== 'study' && (
          <footer className="mt-10 text-center text-[10px] uppercase tracking-[0.3em] text-cream-200/50">
            Made for slow days
          </footer>
        )}
        </ViewShell>
      </div>

      {dayView && (
        <DayView
          dateKey={dayView}
          tasks={tasks}
          onClose={() => setDayView(null)}
          onToggle={toggleTask}
          onMiss={markMissed}
          onDelete={trashTask}
          onUpdate={updateTask}
          onAdd={addTask}
        />
      )}

      {!dayView && (
        <SideDock
          view={view}
          onNavigate={navigate}
          onAssistant={() => setAssistantOpen((prev) => !prev)}
          assistantOpen={assistantOpen}
          showAdmin={admin.isAdmin}
        />
      )}

      {!dayView && view !== 'study' && !assistantOpen && !stoizHidden && (
        <FloatingStoiz onOpen={openAssistantWith} />
      )}

      <AiAssistant
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        tasks={tasks}
        addTask={addTask}
        toggleTask={toggleTask}
        deleteTask={trashTask}
        clearCompleted={clearCompletedToTrash}
        notes={notes}
        addNote={addNote}
        updateProfile={updateProfile}
        appContext={{
          quotes,
          sessions,
          images: images.length,
          trashCount: trash.entries.length,
          archivedCount: archivedTasks.length + archivedNotes.length,
          profile,
        }}
        queued={queued}
        onQueuedHandled={() => setQueued(null)}
      />

      <KeepPanel
        open={keepOpen}
        onClose={() => setKeepOpen(false)}
        trashEntries={trash.entries}
        onRestoreTrash={restoreFromTrash}
        onDeleteForever={trash.removeEntry}
        onEmptyTrash={trash.emptyTrash}
        archivedTasks={archivedTasks}
        archivedNotes={archivedNotes}
        onUnarchiveTask={(id) => setTaskArchived(id, false)}
        onUnarchiveNote={(id) => setNoteArchived(id, false)}
        onTrashArchived={trashArchived}
      />

      <SyncPanel
        open={syncOpen}
        onClose={() => setSyncOpen(false)}
        configured={sync.configured}
        session={sync.session}
        syncing={sync.syncing}
        error={sync.error}
        lastSynced={sync.lastSynced}
        onSignIn={sync.signIn}
        onSignUp={sync.signUp}
        onSignOut={sync.signOut}
        onSyncNow={sync.syncNow}
      />

      {booting && <BootScreen onDone={() => setBooting(false)} />}
      <DailyNote quote={dailyNote} onContinue={finishDailyNote} />
      <ReminderPanel
        open={remindersOpen}
        onClose={() => setRemindersOpen(false)}
        reminders={reminders}
      />
      <ReminderToast
        reminder={reminders.reminder}
        onDismiss={reminders.dismissReminder}
        onOpenAgenda={() => {
          reminders.dismissReminder()
          setDayView(null)
          setRemindersOpen(false)
          navigate('agenda')
        }}
      />
      <AlarmRinging alarm={alarm} />
      <IdleClock active={idleClock.idle} onWake={idleClock.wake} />
      </div>
    </ProfileContext.Provider>
  )
}
