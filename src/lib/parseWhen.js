import { parseDateKey, toDateKey } from '../hooks/useTasks'

const WEEKDAY_WORDS = {
  sunday: 0,
  linggo: 0,
  domingo: 0,
  monday: 1,
  lunes: 1,
  tuesday: 2,
  martes: 2,
  wednesday: 3,
  miyerkules: 3,
  thursday: 4,
  huwebes: 4,
  friday: 5,
  biyernes: 5,
  saturday: 6,
  sabado: 6,
}

const MONTHS = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
}

export function addDays(key, days) {
  const date = parseDateKey(key)
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

function meridiemMinutes(hour, minute, meridiem) {
  let hours = Number(hour)
  const minutes = minute ? Number(minute) : 0
  if (meridiem) {
    const pm = /^p/i.test(meridiem)
    if (hours === 12) hours = pm ? 12 : 0
    else if (pm) hours += 12
  }
  if (hours > 23 || minutes > 59) return null
  return hours * 60 + minutes
}

function asTime(total) {
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(
    total % 60
  ).padStart(2, '0')}`
}

// Reads "8am", "8:30 pm", "at 14:00", "8am - 9:30am" or "from 2 to 3pm".
// Returns 24h "HH:mm" strings plus the text left over. A bare number without
// am/pm, minutes or a range is ignored so titles like "buy 2 milk" stay intact.
export function parseTime(input) {
  let rest = input

  const range = rest.match(
    /\b(?:at|from|between|by|@)?\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?\s*(?:-|–|to|until|till|hanggang)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)\b/i
  )
  if (range) {
    const [, h1, m1, mer1, h2, m2, mer2] = range
    if (h1 && h2 && (mer1 || mer2)) {
      const start = meridiemMinutes(h1, m1, mer1 || mer2)
      let end = meridiemMinutes(h2, m2, mer2 || mer1)
      if (start !== null && end !== null) {
        if (!mer2 && end <= start) end += 12 * 60
        return {
          start: asTime(start),
          end: asTime(end),
          rest: rest.replace(range[0], ' '),
        }
      }
    }
  }

  const word = rest.match(/\b(?:at\s+)?(noon|midnight)\b/i)
  if (word) {
    return {
      start: word[1].toLowerCase() === 'noon' ? '12:00' : '00:00',
      end: null,
      rest: rest.replace(word[0], ' '),
    }
  }

  const single = rest.match(
    /\b(?:at|from|by|@)?\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)\b/i
  )
  if (single) {
    const start = meridiemMinutes(single[1], single[2], single[3])
    if (start !== null) {
      return {
        start: asTime(start),
        end: null,
        rest: rest.replace(single[0], ' '),
      }
    }
  }

  const clock = rest.match(/\b(?:at|from|by|@)\s*(\d{1,2}):(\d{2})\b/i)
  if (clock) {
    const start = meridiemMinutes(clock[1], clock[2], null)
    if (start !== null) {
      return {
        start: asTime(start),
        end: null,
        rest: rest.replace(clock[0], ' '),
      }
    }
  }

  return { start: null, end: null, rest }
}


// Reads "tomorrow", "next week", "Dec 15", "friday", "2026-12-20" and the
// Tagalog/Bisaya equivalents. Returns the date it found plus the text left over.
export function parseWhen(input, today) {
  let rest = input
  let date = null

  if (/\b(tomorrow|bukas|ugma)\b/i.test(rest)) {
    rest = rest.replace(/\b(tomorrow|bukas|ugma)\b/i, ' ')
    date = addDays(today, 1)
  } else if (/\b(today|ngayon|karon)\b/i.test(rest)) {
    rest = rest.replace(/\b(today|ngayon|karon)\b/i, ' ')
    date = today
  } else if (/\b(next week|sa susunod na linggo|sunod nga semana)\b/i.test(rest)) {
    rest = rest.replace(/\b(next week|sa susunod na linggo|sunod nga semana)\b/i, ' ')
    date = addDays(today, 7)
  } else {
    const iso = rest.match(/\b(\d{4}-\d{2}-\d{2})\b/)
    if (iso) {
      date = iso[1]
      rest = rest.replace(iso[0], ' ')
    } else {
      const monthDay = rest.match(
        /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?\b/i
      )
      if (monthDay) {
        const month = MONTHS[monthDay[1].toLowerCase().slice(0, 3)]
        const year = parseDateKey(today).getFullYear()
        if (Number.isInteger(month)) {
          date = toDateKey(new Date(year, month, Number(monthDay[2])))
          rest = rest.replace(monthDay[0], ' ')
        }
      } else {
        const weekday = rest.match(
          /\b(next\s+)?(monday|tuesday|wednesday|thursday|friday|saturday|sunday|lunes|martes|miyerkules|huwebes|biyernes|sabado|linggo|domingo)\b/i
        )
        if (weekday) {
          const target = WEEKDAY_WORDS[weekday[2].toLowerCase()]
          if (Number.isInteger(target)) {
            const base = parseDateKey(today)
            let delta = (target - base.getDay() + 7) % 7
            if (delta === 0 || weekday[1]) delta += 7
            const dateValue = new Date(
              base.getFullYear(),
              base.getMonth(),
              base.getDate() + delta
            )
            date = toDateKey(dateValue)
            rest = rest.replace(weekday[0], ' ')
          }
        }
      }
    }
  }

  return { date, rest }
}
