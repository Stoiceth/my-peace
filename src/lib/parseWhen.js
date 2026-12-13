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
