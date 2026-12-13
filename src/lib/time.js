// Tasks store times as 24h "HH:mm" strings. These helpers turn them into
// readable labels like "8:00am – 9:30am" and minute counts for sorting.

export function timeToMinutes(value) {
  if (!value || typeof value !== 'string') return null
  const match = value.match(/^(\d{1,2}):(\d{2})$/)
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return null
  return hours * 60 + minutes
}

export function minutesToTime(total) {
  const hours = Math.floor(total / 60) % 24
  const minutes = total % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

export function formatTime(value) {
  const total = timeToMinutes(value)
  if (total === null) return ''
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  const display = hours % 12 || 12
  const suffix = hours < 12 ? 'am' : 'pm'
  return `${display}${minutes ? `:${String(minutes).padStart(2, '0')}` : ''}${suffix}`
}

export function formatHour(total) {
  const hours = Math.floor(total / 60) % 24
  const display = hours % 12 || 12
  return `${display} ${hours < 12 ? 'AM' : 'PM'}`
}

// "8:00 – 9:30am" when both times share am/pm, otherwise "11:30am – 1:00pm".
export function formatTimeRange(start, end) {
  if (!start) return ''
  if (!end) return formatTime(start)
  const from = formatTime(start)
  const to = formatTime(end)
  if (from.slice(-2) === to.slice(-2)) {
    return `${from.slice(0, -2)} – ${to}`
  }
  return `${from} – ${to}`
}

export function taskTimeLabel(task) {
  return formatTimeRange(task?.startTime, task?.endTime)
}
