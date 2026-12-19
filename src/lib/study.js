// Shared helpers for the Study Hub: subject colours, week ranges, exam
// countdowns and the study stats shown beside the focus timer.

import { parseDateKey, toDateKey, todayStr } from '../hooks/useTasks'

export const STUDY_TAB_IDS = ['plan', 'focus', 'cards', 'notes']

export const SUBJECT_COLORS = [
  { id: 'wine', label: 'Wine', hex: '#75162e' },
  { id: 'rose', label: 'Rose', hex: '#a03a62' },
  { id: 'amber', label: 'Amber', hex: '#8a5a12' },
  { id: 'forest', label: 'Forest', hex: '#2f5d3a' },
  { id: 'ocean', label: 'Ocean', hex: '#1f4e63' },
  { id: 'plum', label: 'Plum', hex: '#6d2b74' },
]

export const SUBJECT_COLOR_IDS = SUBJECT_COLORS.map((color) => color.id)

export function subjectColor(id) {
  return SUBJECT_COLORS.find((color) => color.id === id) ?? SUBJECT_COLORS[0]
}

// Soft tint derived from a subject's fixed hex colour.
export function tint(hex, alpha = '1f') {
  return `${hex}${alpha}`
}

export function dateKeyFromIso(iso) {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return toDateKey(date)
}

// Monday-to-Sunday range containing the reference day.
export function weekRange(referenceKey = todayStr()) {
  const start = parseDateKey(referenceKey)
  const offset = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - offset)
  const end = new Date(start)
  end.setDate(end.getDate() + 6)
  return { startKey: toDateKey(start), endKey: toDateKey(end) }
}

// Whole-day difference between two YYYY-MM-DD keys (negative when past).
export function daysUntil(dateKey, today = todayStr()) {
  if (!dateKey) return null
  const [year, month, day] = String(dateKey).split('-').map(Number)
  const [nowYear, nowMonth, nowDay] = String(today).split('-').map(Number)
  if (
    ![year, month, day, nowYear, nowMonth, nowDay].every((value) =>
      Number.isFinite(value)
    )
  ) {
    return null
  }
  return Math.round(
    (Date.UTC(year, month - 1, day) -
      Date.UTC(nowYear, nowMonth - 1, nowDay)) /
      86400000
  )
}

export function formatStudyMinutes(total) {
  const minutes = Math.max(0, Math.round(Number(total) || 0))
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours}h ${rest}m` : `${hours}h`
}

export function formatStudyDate(dateKey, { year = false } = {}) {
  if (!dateKey) return ''
  const date = parseDateKey(dateKey)
  if (Number.isNaN(date.getTime())) return dateKey
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(year ? { year: 'numeric' } : {}),
  })
}

export function formatStudyDue(dateKey, today = todayStr()) {
  if (!dateKey) return ''
  if (dateKey === today) return 'Today'
  const todayDate = parseDateKey(today)
  const tomorrow = new Date(todayDate)
  tomorrow.setDate(tomorrow.getDate() + 1)
  if (dateKey === toDateKey(tomorrow)) return 'Tomorrow'
  const date = parseDateKey(dateKey)
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(date.getFullYear() !== todayDate.getFullYear() ? { year: 'numeric' } : {}),
  })
}

export function formatStudyWhen(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function examCountdownLabel(days) {
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  if (days > 1) return `${days}d left`
  return 'Past'
}

export function getStudyOverview({
  sessions = [],
  subjects = [],
  today = todayStr(),
}) {
  const { startKey, endKey } = weekRange(today)
  const weekBySubject = new Map(
    subjects.map((subject) => [subject.id, { sessions: 0, minutes: 0 }])
  )
  const daysWithFocus = new Set()

  let todayMinutes = 0
  let todaySessions = 0
  let weekMinutes = 0
  let weekSessions = 0
  let totalMinutes = 0
  let totalSessions = 0
  let otherMinutes = 0
  let otherSessions = 0

  sessions.forEach((session) => {
    if (
      !session ||
      typeof session.minutes !== 'number' ||
      !Number.isFinite(session.minutes) ||
      session.minutes <= 0
    ) {
      return
    }
    const dayKey = dateKeyFromIso(session.endedAt)
    if (!dayKey) return
    const minutes = session.minutes
    totalMinutes += minutes
    totalSessions += 1
    daysWithFocus.add(dayKey)

    if (dayKey === today) {
      todayMinutes += minutes
      todaySessions += 1
    }
    if (dayKey >= startKey && dayKey <= endKey) {
      weekMinutes += minutes
      weekSessions += 1
      if (session.subjectId && weekBySubject.has(session.subjectId)) {
        const row = weekBySubject.get(session.subjectId)
        row.minutes += minutes
        row.sessions += 1
      } else {
        otherMinutes += minutes
        otherSessions += 1
      }
    }
  })

  // A streak stays alive until the end of today if yesterday was active.
  const cursor = parseDateKey(today)
  if (!daysWithFocus.has(today)) cursor.setDate(cursor.getDate() - 1)
  let streakDays = 0
  while (daysWithFocus.has(toDateKey(cursor))) {
    streakDays += 1
    cursor.setDate(cursor.getDate() - 1)
  }

  const bySubject = subjects.map((subject) => {
    const row = weekBySubject.get(subject.id) ?? { sessions: 0, minutes: 0 }
    return {
      id: subject.id,
      name: subject.name,
      color: subjectColor(subject.color),
      sessions: row.sessions,
      minutes: Math.round(row.minutes),
      targetSessions: subject.targetSessions,
    }
  })

  const exams = subjects
    .map((subject) => {
      const days = daysUntil(subject.examDate, today)
      if (!subject.examDate || days === null || days < 0) return null
      return {
        subjectId: subject.id,
        subjectName: subject.name,
        color: subjectColor(subject.color),
        title: subject.examTitle || 'Exam',
        date: subject.examDate,
        days,
      }
    })
    .filter(Boolean)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1
      return String(a.subjectName).localeCompare(String(b.subjectName))
    })

  return {
    weekStart: startKey,
    weekEnd: endKey,
    todayMinutes: Math.round(todayMinutes),
    todaySessions,
    weekMinutes: Math.round(weekMinutes),
    weekSessions,
    totalMinutes: Math.round(totalMinutes),
    totalSessions,
    streakDays,
    bySubject,
    otherMinutes: Math.round(otherMinutes),
    otherSessions,
    exams,
  }
}
