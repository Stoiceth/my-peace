import { parseTime, parseWhen } from './parseWhen'
import { parseDateKey, todayStr, toDateKey } from '../hooks/useTasks'

const MAX_TASKS = 60
const MAX_TITLE = 120

const PRIORITIES = [
  {
    level: 'high',
    pattern:
      /(?:^|\s)(!{1,3}|high priority|urgent|important|asap|mahalaga|importante|taas nga prayoridad)(?=\s|$)/i,
  },
  {
    level: 'medium',
    pattern: /(?:^|\s)(medium priority|katamtaman|tunga nga prayoridad)(?=\s|$)/i,
  },
  {
    level: 'low',
    pattern: /(?:^|\s)(low priority|mababa|ubos nga prayoridad)(?=\s|$)/i,
  },
]

const RECURRENCES = [
  { value: 'daily', pattern: /\b(every day|daily|araw-araw|adlaw-adlaw)\b/i },
  {
    value: 'weekly',
    pattern: /\b(every week|weekly|linggo-linggo|semana-semana)\b/i,
  },
  {
    value: 'monthly',
    pattern: /\b(every month|monthly|buwan-buwan|bulan-bulan)\b/i,
  },
  {
    value: 'yearly',
    pattern: /\b(every year|yearly|annually|taun-taon|tuig-tuig)\b/i,
  },
]

const BULLET = /^\s*(?:[-*•+–]|\d{1,3}[.)]|\[[ xX]\])\s*/

function stripEdges(value) {
  return value
    .replace(/^[\s,;:.\-–—]+|[\s,;:.\-–—]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function addDays(key, days) {
  const date = parseDateKey(key)
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

function detectPriority(line) {
  for (const { level, pattern } of PRIORITIES) {
    if (pattern.test(line)) {
      return { priority: level, rest: line.replace(pattern, ' ') }
    }
  }
  return { priority: 'none', rest: line }
}

function detectRecurrence(line) {
  for (const { value, pattern } of RECURRENCES) {
    if (pattern.test(line)) {
      return { recurrence: value, rest: line.replace(pattern, ' ') }
    }
  }
  return { recurrence: 'none', rest: line }
}

function cleanTitle(line) {
  return stripEdges(
    line
      .replace(BULLET, '')
      .replace(/^#+\s*/, '')
      .replace(/^(?:task|gawain|buluhaton)\s*[:\-]\s*/i, '')
      .replace(/\s*[–—-]\s*$/, '')
  ).slice(0, MAX_TITLE)
}

/**
 * Turn free-form note text into agenda tasks.
 * Lines may be bullets or numbered items; dates, priorities and
 * repetition are read from English, Tagalog or Bisaya words.
 * A date-only line (e.g. "Friday:") sets the date for the lines after it.
 */
export function parseNoteToTasks(text, today = todayStr()) {
  const lines = String(text ?? '').split(/\r?\n/)
  const out = []
  let contextDate = null

  for (const rawLine of lines) {
    let line = rawLine.trim()
    if (!line) continue

    const checked = line.match(/^\[[xX]\]/)
    if (checked) continue

    line = line.replace(BULLET, '').trim()
    if (!line) continue

    // A date-only line (or a "# Friday" heading) sets the date for what follows.
    const heading = line.replace(/:$/, '').replace(/^#+\s*/, '').trim()
    const whenHeading = parseWhen(heading, today)
    if (whenHeading.date && !stripEdges(whenHeading.rest)) {
      contextDate = whenHeading.date
      continue
    }
    if (/^#+\s/.test(line)) continue

    const when = parseWhen(line, today)
    const time = parseTime(when.rest)
    const dueDate = when.date ?? contextDate ?? today
    const prio = detectPriority(time.rest)
    const recur = detectRecurrence(prio.rest)
    let title = cleanTitle(recur.rest)
    // "Buy flowers on Dec 20" -> drop the dangling "on" once the date is read.
    if (when.date || time.start) {
      title = stripEdges(
        title.replace(/\b(by|on|at|for|due|sa|para|from|of)\s*$/i, '')
      )
    }

    if (!title) continue
    out.push({
      title: title.charAt(0).toUpperCase() + title.slice(1),
      dueDate,
      startTime: time.start,
      endTime: time.end,
      priority: prio.priority,
      recurrence: recur.recurrence,
    })
    if (out.length >= MAX_TASKS) break
  }

  return out
}

export function groupByDate(tasks) {
  const groups = new Map()
  for (const task of tasks) {
    if (!groups.has(task.dueDate)) groups.set(task.dueDate, [])
    groups.get(task.dueDate).push(task)
  }
  return [...groups.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))
}

export { addDays }
