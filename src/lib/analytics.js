// Turns the app's own data into the numbers behind the Insights view.
// Everything is derived on demand: nothing extra is stored.

import { parseDateKey, toDateKey, todayStr } from '../hooks/useTasks'

export const RANGES = [
  { id: 'week', label: 'Week', days: 7 },
  { id: 'month', label: 'Month', days: 30 },
  { id: 'quarter', label: 'Quarter', days: 90 },
]

export const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
export const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0]
const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]

export function shiftKey(key, days) {
  const date = parseDateKey(key)
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

function isoToKey(iso) {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return toDateKey(date)
}

function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

// Groups daily entries into weeks (the last bucket is the most recent).
export function bucketSeries(series, size = 7) {
  if (size <= 1) {
    return series.map((entry) => ({ ...entry, label: entry.key, days: 1 }))
  }
  const buckets = []
  for (let end = series.length; end > 0; end -= size) {
    const chunk = series.slice(Math.max(0, end - size), end)
    const total = chunk.reduce(
      (sum, entry) => ({
        created: sum.created + entry.created,
        completed: sum.completed + entry.completed,
        due: sum.due + entry.due,
        focus: sum.focus + entry.focus,
      }),
      { created: 0, completed: 0, due: 0, focus: 0 }
    )
    buckets.unshift({
      key: chunk[chunk.length - 1].key,
      label: chunk[0].key,
      days: chunk.length,
      ...total,
    })
  }
  return buckets
}

function currentStreak(series) {
  let streak = 0
  for (let index = series.length - 1; index >= 0; index -= 1) {
    const entry = series[index]
    const active = entry.completed > 0 || entry.focus > 0
    if (active) streak += 1
    else if (index === series.length - 1) continue // today may still be young
    else break
  }
  return streak
}

export function buildAnalytics({
  tasks = [],
  sessions = [],
  notes = [],
  images = [],
  quotes = [],
  today = todayStr(),
  days = 7,
}) {
  const keys = []
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    keys.push(shiftKey(today, -offset))
  }
  const start = keys[0]
  const inRange = (key) => Boolean(key) && key >= start && key <= today

  const active = tasks.filter((task) => !task.archived)
  const open = active.filter((task) => !task.completed)
  const overdue = open.filter((task) => task.dueDate && task.dueDate < today)
  const dueToday = open.filter((task) => task.dueDate === today)
  const upcoming = open
    .filter((task) => task.dueDate && task.dueDate > today)
    .sort((a, b) => (a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0))
  const highPriority = open.filter((task) => task.priority === 'high')

  const byDay = new Map(
    keys.map((key) => [key, { key, created: 0, completed: 0, due: 0, focus: 0 }])
  )
  const createdTasksInRange = []
  const completedTasksInRange = []
  const focusSessionsInRange = []
  tasks.forEach((task) => {
    const created = isoToKey(task.createdAt)
    if (byDay.has(created)) {
      byDay.get(created).created += 1
      createdTasksInRange.push({
        id: task.id,
        title: task.title,
        priority: task.priority ?? 'none',
        dueDate: task.dueDate || null,
        completed: Boolean(task.completed),
        key: created,
      })
    }
    if (task.completed) {
      const done = isoToKey(task.completedAt)
      if (byDay.has(done)) {
        byDay.get(done).completed += 1
        completedTasksInRange.push({
          id: task.id,
          title: task.title,
          priority: task.priority ?? 'none',
          dueDate: task.dueDate || null,
          completedAt: task.completedAt,
          key: done,
        })
      }
    }
    if (task.dueDate && byDay.has(task.dueDate)) byDay.get(task.dueDate).due += 1
  })
  sessions.forEach((session) => {
    const day = isoToKey(session.endedAt)
    if (byDay.has(day)) {
      byDay.get(day).focus += session.minutes ?? 0
      focusSessionsInRange.push({
        id: session.id,
        key: day,
        endedAt: session.endedAt,
        minutes: session.minutes ?? 0,
        title: session.taskTitle || (session.subjectName ? `Study ${session.subjectName}` : 'Open focus'),
      })
    }
  })
  completedTasksInRange.sort((a, b) =>
    String(b.completedAt).localeCompare(String(a.completedAt))
  )
  focusSessionsInRange.sort((a, b) =>
    String(b.endedAt).localeCompare(String(a.endedAt))
  )
  const series = [...byDay.values()]

  const completed = series.reduce((sum, entry) => sum + entry.completed, 0)
  const created = series.reduce((sum, entry) => sum + entry.created, 0)
  const focusMinutes = Math.round(
    series.reduce((sum, entry) => sum + entry.focus, 0)
  )
  const focusSessions = sessions.filter((session) =>
    inRange(isoToKey(session.endedAt))
  ).length

  const dueInRange = tasks.filter((task) => inRange(task.dueDate))
  const dueDone = dueInRange.filter((task) => task.completed)
  const dueTasksInRange = dueInRange
    .map((task) => ({
      id: task.id,
      title: task.title,
      dueDate: task.dueDate,
      priority: task.priority ?? 'none',
      completed: Boolean(task.completed),
      overdue: !task.completed && task.dueDate < today,
    }))
    .sort((a, b) => (a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0))
  const rate = dueInRange.length
    ? Math.round((dueDone.length / dueInRange.length) * 100)
    : null

  const streak = currentStreak(series)
  const activeDays = series.filter(
    (entry) => entry.completed > 0 || entry.focus > 0
  ).length

  const weekday = Array.from({ length: 7 }, () => ({
    completed: 0,
    focus: 0,
    days: 0,
  }))
  series.forEach((entry) => {
    const day = parseDateKey(entry.key).getDay()
    weekday[day].completed += entry.completed
    weekday[day].focus += entry.focus
    weekday[day].days += 1
  })
  const busiestDay = weekday
    .map((entry, index) => ({
      index,
      label: WEEKDAY_NAMES[index],
      average: entry.days ? entry.completed / entry.days : 0,
    }))
    .sort((a, b) => b.average - a.average)[0]

  // 12-week activity map, independent of the selected range.
  const heatKeys = []
  for (let offset = 12 * 7 - 1; offset >= 0; offset -= 1) {
    heatKeys.push(shiftKey(today, -offset))
  }
  const heatCounts = new Map(heatKeys.map((key) => [key, 0]))
  tasks.forEach((task) => {
    if (!task.completed) return
    const done = isoToKey(task.completedAt)
    if (heatCounts.has(done)) heatCounts.set(done, heatCounts.get(done) + 1)
  })
  sessions.forEach((session) => {
    const day = isoToKey(session.endedAt)
    if (heatCounts.has(day)) {
      heatCounts.set(day, heatCounts.get(day) + (session.minutes ?? 0) / 25)
    }
  })
  const heat = heatKeys.map((key) => {
    const count = heatCounts.get(key) ?? 0
    return {
      key,
      count: Math.round(count * 100) / 100,
      level: Math.min(4, Math.ceil(count)),
    }
  })

  const workload = []
  for (let offset = 0; offset < 7; offset += 1) {
    const key = shiftKey(today, offset)
    const dayOpen = open.filter((task) => task.dueDate === key)
    const dayDone = tasks.filter(
      (task) => task.dueDate === key && task.completed
    )
    workload.push({
      key,
      open: dayOpen.length,
      done: dayDone.length,
      openTasks: dayOpen.map((task) => task.title),
      doneTasks: dayDone.map((task) => task.title),
    })
  }

  const priorities = ['high', 'medium', 'low', 'none'].map((level) => {
    const items = open.filter((task) => (task.priority ?? 'none') === level)
    return {
      level,
      count: items.length,
      tasks: items
        .map((task) => ({
          id: task.id,
          title: task.title,
          dueDate: task.dueDate || null,
          overdue: Boolean(task.dueDate && task.dueDate < today),
          dueToday: task.dueDate === today,
        }))
        .sort((a, b) => {
          if (a.overdue !== b.overdue) return a.overdue ? -1 : 1
          if (a.dueDate && b.dueDate) {
            return a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0
          }
          return a.dueDate ? -1 : b.dueDate ? 1 : 0
        }),
    }
  })

  const insights = []
  if (overdue.length) {
    insights.push(
      `${plural(overdue.length, 'task')} ${
        overdue.length === 1 ? 'is' : 'are'
      } overdue. Reschedule or clear them.`
    )
  }
  if (rate !== null && rate < 50 && dueInRange.length >= 3) {
    insights.push(
      `You finish about ${rate}% of due tasks. Smaller tasks or earlier reminders help.`
    )
  } else if (rate !== null && rate >= 80) {
    insights.push(`${rate}% of due tasks done. Strong rhythm.`)
  }
  if (focusMinutes === 0) {
    insights.push(
      'No focus sessions in this range. Start with one 25-minute block.'
    )
  } else if (focusMinutes >= days * 20) {
    insights.push(
      `You focused ${focusMinutes} minutes, about ${Math.round(
        focusMinutes / days
      )} a day.`
    )
  }
  if (streak >= 3) {
    insights.push(`A ${streak}-day streak. Keep it warm.`)
  }
  if (busiestDay && busiestDay.average > 0) {
    insights.push(
      `${busiestDay.label} is your busiest day — ${busiestDay.average.toFixed(
        1
      )} tasks a day.`
    )
  }
  if (dueToday.length >= 5) {
    insights.push(
      `${dueToday.length} tasks are due today. Pick the three that matter most.`
    )
  }
  if (highPriority.length) {
    insights.push(
      `${plural(highPriority.length, 'high-priority task')} still open.`
    )
  }
  if (upcoming.length) {
    insights.push(
      `Next deadline: “${upcoming[0].title}” on ${upcoming[0].dueDate}.`
    )
  }

  return {
    days,
    rangeStart: start,
    rangeEnd: today,
    series,
    completed,
    created,
    focusMinutes,
    focusSessions,
    focusSessionsInRange,
    completedTasksInRange,
    createdTasksInRange,
    dueTasksInRange,
    rate,
    dueInRange: dueInRange.length,
    dueDone: dueDone.length,
    streak,
    activeDays,
    open: open.length,
    overdue: overdue.length,
    dueToday: dueToday.length,
    highPriority: highPriority.length,
    weekday: WEEKDAY_ORDER.map((index) => ({
      index,
      label: WEEKDAY_LABELS[index],
      name: WEEKDAY_NAMES[index],
      ...weekday[index],
    })),
    heat,
    workload,
    priorities,
    insights,
    extra: { notes: notes.length, images: images.length, quotes: quotes.length },
  }
}
