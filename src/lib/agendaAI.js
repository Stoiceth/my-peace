import { parseDateKey, sortTasks, toDateKey, todayStr } from '../hooks/useTasks'

const WEEKDAYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
]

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
  miyerkules2: 3,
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

const STRONG_TL = [
  'ang', 'mga', 'ako', 'ikaw', 'siya', 'meron', 'mayroon', 'bukas', 'ngayon',
  'gawain', 'gawin', 'natin', 'tayo', 'hindi', 'paano', 'bakit', 'saan',
  'kailan', 'salamat', 'kumusta', 'tapos', 'tapusin', 'burahin', 'bakit',
  'dapat', 'gusto', 'ayaw', 'pwede', 'meron', 'walang',
]

const STRONG_CEB = [
  'unsa', 'kinsa', 'kanus-a', 'asa', 'ngano', 'karon', 'ugma', 'akong',
  'imong', 'nako', 'nimo', 'namo', 'ninyo', 'buluhaton', 'buhaton', 'humana',
  'nahuman', 'padayon', 'ganahan', 'dili', 'palihug', 'adlaw', 'buntag',
  'udto', 'gabii', 'tangtanga', 'idugang', 'dugang', 'hinumdumi',
]

export function detectLanguage(input) {
  const words = String(input ?? '')
    .toLowerCase()
    .split(/[^a-z-]+/)
    .filter(Boolean)
  let tl = 0
  let ceb = 0
  for (const word of words) {
    if (STRONG_TL.includes(word)) tl += 1
    if (STRONG_CEB.includes(word)) ceb += 1
  }
  if (ceb > tl) return 'ceb'
  if (tl > ceb) return 'tl'
  return 'en'
}

const TEXT = {
  en: {
    ask: 'Tell me what you need, or ask what is on your plate.',
    addHelp: 'What should I add? Try: “Add call the studio tomorrow at high priority”.',
    addFailed: 'What should I add? Try: “Add call the studio tomorrow at high priority”.',
    added: ({ title, when, extras }) =>
      `Added “${title}” for ${when}${extras ? ` (${extras})` : ''}.`,
    completeAsk: 'Which task should I complete?',
    completeNotFound: ({ query }) =>
      `I could not find an open task matching “${query}”.`,
    completed: ({ title }) => `Completed “${title}”. Nicely done.`,
    completedRecurring: ({ title, recurrence }) =>
      `Completed “${title}”. I scheduled the next ${recurrence} occurrence.`,
    deleteAsk: 'Which task should I remove?',
    deleteNotFound: ({ query }) => `I could not find a task matching “${query}”.`,
    deleted: ({ title }) => `Removed “${title}”.`,
    clearEmpty: 'There are no completed tasks to clear.',
    cleared: ({ count }) => `Cleared ${plural(count, 'completed task')}.`,
    help:
      'I keep an eye on your agenda and notes:\n' +
      '• “What is due today?”\n' +
      '• “What is overdue?”\n' +
      '• “What is on Friday?”\n' +
      '• “Add call the studio tomorrow at high priority”\n' +
      '• “Note: bring the printed swatches”\n' +
      '• “Read my notes”\n' +
      '• “Complete review the deck”\n' +
      '• “Plan my day”',
    greetingClear: 'Hi. Your agenda is clear. What can I do for you?',
    greeting: ({ bits }) => `Hi. You have ${bits}. What can I do for you?`,
    notesEmpty: 'The board is empty. Say “Note: …” and I will save it.',
    notesList: ({ lines }) => `Here is what is on your board:\n${lines}`,
    noteSaved: ({ title }) => `Saved “${title}” to your notes.`,
    noteHelp: 'What should I write down? Try: “Note: bring the printed swatches”.',
    planEmptyNext: ({ title, when }) =>
      `Nothing is due today. Your next task is “${title}” on ${when}. A good day to get ahead.`,
    planEmpty: 'Nothing is due today and nothing is scheduled. A rare clean slate.',
    plan: ({ plan }) =>
      `Here is a calm plan for today:\n${plan}\n\nStart with the oldest overdue item, then take the rest one at a time.`,
    planOverdue: ({ when }) => `overdue since ${when}`,
    planToday: 'today',
    overdueNone: 'Nothing is overdue. You are all caught up.',
    overdue: ({ count, list }) => `${capitalize(plural(count, 'overdue task'))}:\n${list}`,
    overdueLine: ({ title, when }) => `• ${title} — was due ${when}`,
    tomorrowNone: 'Nothing is scheduled for tomorrow yet.',
    tomorrow: ({ count, list }) => `Tomorrow you have ${plural(count, 'task')}:\n${list}`,
    upcomingNone: 'Nothing is scheduled ahead. Enjoy the space.',
    upcoming: ({ count, list }) => `Coming up (${plural(count, 'task')}):\n${list}`,
    completedNone: 'Nothing is completed yet. The day is young.',
    completed: ({ count, list }) => `You have completed ${plural(count, 'task')}:\n${list}`,
    todayClear: 'Nothing is due today. Your slate is clean.',
    today: ({ count, list }) => `Today you have ${plural(count, 'task')}:\n${list}`,
    todayOverdue: ({ list }) => `\n\nAlso overdue: ${list}.`,
    dayNone: ({ when }) => `Nothing is scheduled for ${when}.`,
    day: ({ when, list }) => `${capitalize(when)}:\n${list}`,
    summaryEmpty: 'Your agenda is empty. Add a task and I will keep track of it.',
    summary: ({ open, today, overdue, done, next }) =>
      `Here is the shape of things: ${plural(open, 'open task')}, ${today} due today, ${overdue} overdue, ${done} completed.` +
      (next ? `\nNext up: “${next.title}” on ${next.when}.` : ''),
    fallbackDueToday: ({ count }) =>
      `I mostly track your agenda. Right now ${plural(count, 'task')} is due today. Try “Plan my day” or “Note: …”.`,
    fallback:
      'I keep track of this agenda. Try “What is due today?”, “Note: buy flowers”, ' +
      'or “Complete review the deck”.',
    taskNotes: ({ list }) => `Notes on your open tasks:\n${list}`,
    taskNotesEmpty: 'No open task has notes yet.',
    thanks: 'Anytime. Take it gently.',
    recurrence: { daily: 'daily', weekly: 'weekly', monthly: 'monthly' },
    todayWord: 'today',
    tomorrowWord: 'tomorrow',
    high: 'high', medium: 'medium', low: 'low',
  },
  tl: {
    ask: 'Sabihin mo kung ano ang kailangan mo, o itanong kung ano ang nasa plato mo.',
    addHelp: 'Ano ang idadagdag? Halimbawa: “Idagdag ang tawag sa studio bukas, mahalaga”.',
    addFailed: 'Ano ang idadagdag? Halimbawa: “Idagdag ang tawag sa studio bukas”.',
    added: ({ title, when, extras }) =>
      `Naidagdag ang “${title}” para ${when}${extras ? ` (${extras})` : ''}.`,
    completeAsk: 'Aling gawain ang tatapusin ko?',
    completeNotFound: ({ query }) => `Wala akong makitang bukas na gawain na “${query}”.`,
    completed: ({ title }) => `Tapos na ang “${title}”. Magaling!`,
    completedRecurring: ({ title, recurrence }) =>
      `Tapos na ang “${title}”. Naka-iskedyul na ang susunod na ${recurrence}.`,
    deleteAsk: 'Aling gawain ang tatanggalin ko?',
    deleteNotFound: ({ query }) => `Wala akong makitang gawain na “${query}”.`,
    deleted: ({ title }) => `Tinanggal ang “${title}”.`,
    clearEmpty: 'Wala pang natapos na gawain na puwedeng linisin.',
    cleared: ({ count }) => `Nilinis ang ${count} natapos na gawain.`,
    help:
      'Binabantayan ko ang iyong agenda at mga nota:\n' +
      '• “Ano ang gagawin ngayon?”\n' +
      '• “Ano ang nalampasan na?”\n' +
      '• “Idagdag ang tawag sa studio bukas”\n' +
      '• “Note: dalhin ang printed swatches”\n' +
      '• “Basaha ang mga nota ko”\n' +
      '• “Tapusin ang review ng deck”\n' +
      '• “Plano para sa araw ko”',
    greetingClear: 'Kumusta. Malinis ang agenda mo. Ano ang maitutulong ko?',
    greeting: ({ bits }) => `Kumusta. May ${bits} ka. Ano ang maitutulong ko?`,
    notesEmpty: 'Walang laman ang board. Sabihin ang “Note: …” at itatago ko.',
    notesList: ({ lines }) => `Heto ang nasa board mo:\n${lines}`,
    noteSaved: ({ title }) => `Naitala ang “${title}” sa mga nota mo.`,
    noteHelp: 'Ano ang isusulat natin? Halimbawa: “Note: dalhin ang swatches”.',
    planEmptyNext: ({ title, when }) =>
      `Wala kang dapat gawin ngayon. Susunod mo ay “${title}” sa ${when}. Magandang araw para mauna.`,
    planEmpty: 'Wala kang gawain ngayon at walang naka-iskedyul. Bihirang pagkakataon.',
    plan: ({ plan }) =>
      `Heto ang kalmadong plano ngayon:\n${plan}\n\nUlitin muna ang pinakamatandang nalampasan, tapos isa-isa.`,
    planOverdue: ({ when }) => `nalampasan mula ${when}`,
    planToday: 'ngayon',
    overdueNone: 'Wala kang nalampasang gawain. Maaari ka nang magpahinga.',
    overdue: ({ count, list }) => `${count} nalampasang gawain:\n${list}`,
    overdueLine: ({ title, when }) => `• ${title} — dapat ay ${when}`,
    tomorrowNone: 'Wala pang naka-iskedyul para bukas.',
    tomorrow: ({ count, list }) => `Bukas, may ${count} kang gawain:\n${list}`,
    upcomingNone: 'Wala pang naka-iskedyul sa unahan. Pahinga ka muna.',
    upcoming: ({ count, list }) => `Paparating (${count} gawain):\n${list}`,
    completedNone: 'Wala pang natapos. Bata pa ang araw.',
    completed: ({ count, list }) => `Natapos mo na ang ${count} gawain:\n${list}`,
    todayClear: 'Wala kang gagawin ngayon. Malinis ang pahina.',
    today: ({ count, list }) => `Ngayon, may ${count} kang gawain:\n${list}`,
    todayOverdue: ({ list }) => `\n\nNalampasan din: ${list}.`,
    dayNone: ({ when }) => `Walang naka-iskedyul para ${when}.`,
    day: ({ when, list }) => `Para ${when}:\n${list}`,
    summaryEmpty: 'Walang laman ang agenda mo. Magdagdag ng gawain at ako ang bahala.',
    summary: ({ open, today, overdue, done, next }) =>
      `Heto ang kabuuan: ${open} bukas na gawain, ${today} ngayon, ${overdue} nalampasan, ${done} tapos.` +
      (next ? `\nSusunod: “${next.title}” sa ${next.when}.` : ''),
    fallbackDueToday: ({ count }) =>
      `Agenda at nota ang inaalagaan ko. Ngayon, may ${count} kang gawain. Subukan ang “Plano para sa araw ko” o “Note: …”.`,
    fallback:
      'Sinusubaybayan ko ang agenda mo. Subukan ang “Ano ang gagawin ngayon?”, ' +
      '“Note: bumili ng bulaklak”, o “Tapusin ang review ng deck”.',
    taskNotes: ({ list }) => `Mga nota sa bukas na gawain:\n${list}`,
    taskNotesEmpty: 'Wala pang nota ang mga bukas na gawain.',
    thanks: 'Walang anuman. Dahan-dahan lang.',
    recurrence: { daily: 'araw-araw', weekly: 'linggo-linggo', monthly: 'buwan-buwan' },
    todayWord: 'ngayon',
    tomorrowWord: 'bukas',
    high: 'mataas', medium: 'katamtaman', low: 'mababa',
  },
  ceb: {
    ask: 'Sultihi ko kung unsa ang kinahanglan, o pangutana kung unsa ang naa sa imong lamesa.',
    addHelp: 'Unsa ang idugang? Pananglitan: “Idugang ang tawag sa studio ugma, importante”.',
    addFailed: 'Unsa ang idugang? Pananglitan: “Idugang ang tawag sa studio ugma”.',
    added: ({ title, when, extras }) =>
      `Nadugang ang “${title}” para ${when}${extras ? ` (${extras})` : ''}.`,
    completeAsk: 'Unsang buluhaton ang humanon nako?',
    completeNotFound: ({ query }) => `Wala koy nakit-an nga bukas nga buluhaton nga “${query}”.`,
    completed: ({ title }) => `Humana ang “${title}”. Maayo!`,
    completedRecurring: ({ title, recurrence }) =>
      `Humana ang “${title}”. Na-iskedyul na ang sunod nga ${recurrence}.`,
    deleteAsk: 'Unsang buluhaton ang tangtangon nako?',
    deleteNotFound: ({ query }) => `Wala koy nakit-an nga buluhaton nga “${query}”.`,
    deleted: ({ title }) => `Gitangtang ang “${title}”.`,
    clearEmpty: 'Wala pa’y nahuman nga buluhaton nga malimpyohan.',
    cleared: ({ count }) => `Nalimpyohan ang ${count} ka nahuman nga buluhaton.`,
    help:
      'Gibantayan nako ang imong agenda ug mga nota:\n' +
      '• “Unsa ang buhaton karon?”\n' +
      '• “Unsa ang nalapas na?”\n' +
      '• “Idugang ang tawag sa studio ugma”\n' +
      '• “Note: dad-a ang printed swatches”\n' +
      '• “Basaha akong mga nota”\n' +
      '• “Humana ang review sa deck”\n' +
      '• “Plano para sa adlaw”',
    greetingClear: 'Kumusta. Limpyo ang imong agenda. Unsa akong matabang?',
    greeting: ({ bits }) => `Kumusta. Naa kay ${bits}. Unsa akong matabang?`,
    notesEmpty: 'Walay sulod ang board. Isulti ang “Note: …” ug itago nako.',
    notesList: ({ lines }) => `Ania ang naa sa imong board:\n${lines}`,
    noteSaved: ({ title }) => `Natago ang “${title}” sa imong mga nota.`,
    noteHelp: 'Unsa ang isulat nato? Pananglitan: “Note: dad-a ang swatches”.',
    planEmptyNext: ({ title, when }) =>
      `Wala kay buhaton karon. Sunod nimo ang “${title}” sa ${when}. Maayong adlaw para muuna.`,
    planEmpty: 'Wala kay buhaton karon ug walay naka-iskedyul. Bihira nga kahigayunan.',
    plan: ({ plan }) =>
      `Ania ang kalma nga plano karon:\n${plan}\n\nSugdi ang pinakadugay nang nalapas, dayon tagsa-tagsa.`,
    planOverdue: ({ when }) => `nalapas sukad ${when}`,
    planToday: 'karon',
    overdueNone: 'Wala kay nalapas nga buluhaton. Makapahulay na ka.',
    overdue: ({ count, list }) => `${count} ka nalapas nga buluhaton:\n${list}`,
    overdueLine: ({ title, when }) => `• ${title} — dapat ${when}`,
    tomorrowNone: 'Wala pa’y naka-iskedyul para ugma.',
    tomorrow: ({ count, list }) => `Ugma, naa kay ${count} ka buluhaton:\n${list}`,
    upcomingNone: 'Wala pa’y naka-iskedyul sa unahan. Pahulay sa.',
    upcoming: ({ count, list }) => `Umaabot (${count} ka buluhaton):\n${list}`,
    completedNone: 'Wala pa’y nahuman. Bata pa ang adlaw.',
    completed: ({ count, list }) => `Nahuman na nimo ang ${count} ka buluhaton:\n${list}`,
    todayClear: 'Wala kay buhaton karon. Limpyo ang panid.',
    today: ({ count, list }) => `Karon, naa kay ${count} ka buluhaton:\n${list}`,
    todayOverdue: ({ list }) => `\n\nNalapas usab: ${list}.`,
    dayNone: ({ when }) => `Walay naka-iskedyul para ${when}.`,
    day: ({ when, list }) => `Para ${when}:\n${list}`,
    summaryEmpty: 'Walay sulod ang agenda. Idugang og buluhaton ug ako ang bahala.',
    summary: ({ open, today, overdue, done, next }) =>
      `Ania ang kahimtang: ${open} ka bukas nga buluhaton, ${today} karon, ${overdue} nalapas, ${done} humana.` +
      (next ? `\nSunod: “${next.title}” sa ${next.when}.` : ''),
    fallbackDueToday: ({ count }) =>
      `Agenda ug nota ang akong giatiman. Karon, naa kay ${count} ka buluhaton. Sulayi ang “Plano para sa adlaw” o “Note: …”.`,
    fallback:
      'Gisubay nako ang imong agenda. Sulayi ang “Unsa ang buhaton karon?”, ' +
      '“Note: palit og bulak”, o “Humana ang review sa deck”.',
    taskNotes: ({ list }) => `Mga nota sa bukas nga buluhaton:\n${list}`,
    taskNotesEmpty: 'Wala pa’y nota ang bukas nga buluhaton.',
    thanks: 'Wala’y sapayan. Hinay-hinay lang.',
    recurrence: { daily: 'adlaw-adlaw', weekly: 'semana-semana', monthly: 'bulan-bulan' },
    todayWord: 'karon',
    tomorrowWord: 'ugma',
    high: 'taas', medium: 'tunga', low: 'ubos',
  },
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

function addDays(key, days) {
  const date = parseDateKey(key)
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

function humanDate(key, today) {
  if (key === today) return 'today'
  if (key === addDays(today, 1)) return 'tomorrow'
  return parseDateKey(key).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

function localDate(key, today, lang) {
  if (key === today) return TEXT[lang].todayWord
  if (key === addDays(today, 1)) return TEXT[lang].tomorrowWord
  return humanDate(key, today)
}

function lines(tasks, today, lang, { showDate = false } = {}) {
  return tasks
    .map((task) => {
      const bits = [`• ${task.title}`]
      if (showDate && task.dueDate) bits.push(` — ${localDate(task.dueDate, today, lang)}`)
      else if (task.priority && task.priority !== 'none')
        bits.push(` — ${capitalize(TEXT[lang][task.priority] ?? task.priority)}`)
      if (task.recurrence && task.recurrence !== 'none')
        bits.push(` · ${TEXT[lang].recurrence[task.recurrence]}`)
      return bits.join('')
    })
    .join('\n')
}

function stripEdges(value) {
  return value
    .replace(/^[\s,;:.\-–—]+|[\s,;:.\-–—]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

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

function parseAddCommand(input, today, lang) {
  let rest = input.replace(
    /^(please\s+)?(add|create|schedule|remind me to|remember to|i need to|i have to|new task|idagdag|dagdagan|gawin|alalahanin|i-schedule|i-note|ilista|idugang|dugang|buhat|hinumdumi|iiskedyul)\b[:,]?\s*/i,
    ''
  )
  rest = rest.replace(/^(a\s+)?(new\s+)?(task|gawain|buluhaton)\s+(to\s+)?/i, '')

  const when = parseWhen(rest, today)
  rest = when.rest

  let priority = 'none'
  if (/\b(high priority|urgent|important|asap|mahalaga|importante|taas nga prayoridad)\b/i.test(rest)) {
    priority = 'high'
    rest = rest.replace(/\b(high priority|urgent|important|asap|mahalaga|importante|taas nga prayoridad)\b/gi, ' ')
  } else if (/\b(medium priority|katamtaman|tunga nga prayoridad)\b/i.test(rest)) {
    priority = 'medium'
    rest = rest.replace(/\b(medium priority|katamtaman|tunga nga prayoridad)\b/gi, ' ')
  } else if (/\b(low priority|mababa|ubos nga prayoridad)\b/i.test(rest)) {
    priority = 'low'
    rest = rest.replace(/\b(low priority|mababa|ubos nga prayoridad)\b/gi, ' ')
  }

  let recurrence = 'none'
  if (/\b(every day|daily|araw-araw|adlaw-adlaw)\b/i.test(rest)) {
    recurrence = 'daily'
    rest = rest.replace(/\b(every day|daily|araw-araw|adlaw-adlaw)\b/gi, ' ')
  } else if (/\b(every week|weekly|linggo-linggo|semana-semana)\b/i.test(rest)) {
    recurrence = 'weekly'
    rest = rest.replace(/\b(every week|weekly|linggo-linggo|semana-semana)\b/gi, ' ')
  } else if (/\b(every month|monthly|buwan-buwan|bulan-bulan)\b/i.test(rest)) {
    recurrence = 'monthly'
    rest = rest.replace(/\b(every month|monthly|buwan-buwan|bulan-bulan)\b/gi, ' ')
  }

  const title = stripEdges(
    rest
      .replace(/\b(please|thanks|thank you|palihug|salamat)\b/gi, ' ')
      .replace(/\b(by|on|at|for|due|sa|para|saad)\s*$/i, ' ')
  )

  if (!title) return null
  return {
    title: title.charAt(0).toUpperCase() + title.slice(1),
    dueDate: when.date ?? today,
    priority,
    recurrence,
  }
}

function findTask(query, list) {
  const needle = query.trim().toLowerCase()
  if (!needle) return null

  let best = null
  let bestScore = 0
  for (const task of list) {
    const title = task.title.toLowerCase()
    let score = 0
    if (title === needle) score = 100
    else if (title.startsWith(needle)) score = 80
    else if (title.includes(needle)) score = 60
    else if (needle.includes(title)) score = 40
    if (score > bestScore) {
      best = task
      bestScore = score
    }
  }
  return best
}

function parseNoteCommand(text, lang) {
  const match = text.match(
    /^(?:please\s+)?(?:note|take a note|write a note|save a note|isulat|i-note|magsulat|isulat mo|itago|itago mo)\s*[:\-–]?\s*(.+)$/i
  )
  if (!match) return null
  const body = match[1].trim()
  if (!body) return null
  const firstLine = body.split(/[\n.!?]/)[0].trim()
  return {
    title: firstLine.slice(0, 48),
    body,
    color: 'cream',
  }
}

export function getAssistantReply(input, tasks, today = todayStr(), notes = []) {
  const text = String(input ?? '').trim()
  const lower = text.toLowerCase()
  const lang = detectLanguage(text)
  const T = TEXT[lang]
  const open = tasks.filter((task) => !task.completed)
  const done = tasks.filter((task) => task.completed)
  const dueToday = open.filter((task) => task.dueDate === today)
  const overdue = open.filter((task) => task.dueDate && task.dueDate < today)
  const upcoming = open.filter((task) => task.dueDate && task.dueDate > today)

  if (!text) return { message: T.ask }

  // Notes on the board
  if (
    /^(note|take a note|write a note|save a note|isulat|i-note|magsulat|isulat mo|itago|itago mo)\b/i.test(
      text
    ) ||
    /^\s*note\s*:/i.test(text)
  ) {
    const note = parseNoteCommand(text, lang)
    if (!note) return { message: T.noteHelp }
    return {
      message: T.noteSaved({ title: note.title }),
      action: { type: 'addNote', note },
    }
  }

  if (
    /\b(notes?|nota|mga nota|board)\b/i.test(lower) &&
    /\b(read|show|list|what|about|basaha|ipakita|unsa|ano|anong|sulat)\b/i.test(lower)
  ) {
    if (!notes.length) return { message: T.notesEmpty }
    const newest = [...notes]
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .slice(0, 6)
    return {
      message: T.notesList({
        lines: newest
          .map((note) => `• ${note.title || note.body.slice(0, 40)}`)
          .join('\n'),
      }),
    }
  }

  // Create a task
  if (
    /^(please\s+)?(add|create|schedule|remind me to|remember to|i need to|i have to|new task|idagdag|dagdagan|gawin|alalahanin|i-schedule|idugang|dugang|buhat|hinumdumi|iiskedyul)\b/i.test(
      text
    )
  ) {
    const parsed = parseAddCommand(text, today, lang)
    if (!parsed) return { message: T.addFailed }

    const extras = []
    if (parsed.priority !== 'none') extras.push(`${T[parsed.priority]} priority`)
    if (parsed.recurrence !== 'none')
      extras.push(`repeats ${T.recurrence[parsed.recurrence]}`)

    return {
      message: T.added({
        title: parsed.title,
        when: localDate(parsed.dueDate, today, lang),
        extras: extras.join(', '),
      }),
      action: { type: 'add', task: parsed },
    }
  }

  // Complete a task
  if (
    /^(complete|finish|mark|check off|done with|i finished|tapusin|tapos na|markahan|humana|nahuman)\b/i.test(
      text
    )
  ) {
    const query = stripEdges(
      text
        .replace(
          /^(complete|finish|mark|check off|done with|i finished|tapusin|tapos na|markahan|humana|nahuman)\b/i,
          ' '
        )
        .replace(/\b(as done|done|please|na|ang)\b/gi, ' ')
    )
    const found = findTask(query, open)
    if (!found) {
      return {
        message: query ? T.completeNotFound({ query }) : T.completeAsk,
      }
    }
    return {
      message:
        found.recurrence && found.recurrence !== 'none'
          ? T.completedRecurring({
              title: found.title,
              recurrence: T.recurrence[found.recurrence],
            })
          : T.completed({ title: found.title }),
      action: { type: 'toggle', id: found.id },
    }
  }

  // Delete a task
  if (/^(delete|remove|drop|burahin|tangtangin|tangtanga|wagtang)\b/i.test(text)) {
    const query = stripEdges(
      text.replace(/^(delete|remove|drop|burahin|tangtangin|tangtanga|wagtang)\b/i, ' ')
    )
    const found = findTask(query, tasks)
    if (!found) {
      return { message: query ? T.deleteNotFound({ query }) : T.deleteAsk }
    }
    return {
      message: T.deleted({ title: found.title }),
      action: { type: 'delete', id: found.id },
    }
  }

  if (/\b(clear|linisin|limpyohan)\b.*\b(completed|tapos|humana)\b/i.test(text)) {
    if (!done.length) return { message: T.clearEmpty }
    return {
      message: T.cleared({ count: done.length }),
      action: { type: 'clearCompleted' },
    }
  }

  if (/\b(help|commands|tulong|tabang)\b/i.test(lower)) {
    return { message: T.help }
  }

  if (
    /^(hi|hello|hey|yo|good morning|good evening|kumusta|musta|maayong buntag|maayong gabii)\b/i.test(
      lower
    )
  ) {
    const bits = []
    if (dueToday.length) bits.push(`${dueToday.length} ${T.todayWord}`)
    if (overdue.length) bits.push(`${overdue.length} overdue`)
    return {
      message: bits.length ? T.greeting({ bits: bits.join(' and ') }) : T.greetingClear,
    }
  }

  if (/\b(thanks|thank you|salamat)\b/i.test(lower)) {
    return { message: T.thanks }
  }

  if (/\bplan\b|\bplano\b/i.test(lower)) {
    const focus = [...overdue, ...dueToday]
    if (!focus.length) {
      const next = upcoming.sort(sortTasks)[0]
      return {
        message: next
          ? T.planEmptyNext({
              title: next.title,
              when: localDate(next.dueDate, today, lang),
            })
          : T.planEmpty,
      }
    }
    const ordered = focus.sort(sortTasks).slice(0, 4)
    const plan = ordered
      .map((task, index) => {
        const why =
          task.dueDate < today
            ? T.planOverdue({ when: humanDate(task.dueDate, today) })
            : T.planToday
        return `${index + 1}. ${task.title} — ${why}${
          task.priority !== 'none' ? `, ${T[task.priority]} priority` : ''
        }`
      })
      .join('\n')
    return { message: T.plan({ plan }) }
  }

  if (/\b(overdue|late|behind|nalampasan|nalapas|late na)\b/i.test(lower)) {
    if (!overdue.length) return { message: T.overdueNone }
    return {
      message: T.overdue({
        count: overdue.length,
        list: overdue
          .sort(sortTasks)
          .map((task) =>
            T.overdueLine({
              title: task.title,
              when: humanDate(task.dueDate, today),
            })
          )
          .join('\n'),
      }),
    }
  }

  if (/\b(tomorrow|bukas|ugma)\b/i.test(lower)) {
    const tomorrow = addDays(today, 1)
    const list = open.filter((task) => task.dueDate === tomorrow)
    if (!list.length) return { message: T.tomorrowNone }
    return {
      message: T.tomorrow({
        count: list.length,
        list: lines(list.sort(sortTasks), today, lang),
      }),
    }
  }

  if (
    /\b(upcoming|next 7|this week|next week|week ahead|schedule|susunod|paparating|umaabot)\b/i.test(
      lower
    )
  ) {
    if (!upcoming.length) return { message: T.upcomingNone }
    return {
      message: T.upcoming({
        count: upcoming.length,
        list: lines(upcoming.sort(sortTasks).slice(0, 8), today, lang, {
          showDate: true,
        }),
      }),
    }
  }

  if (/\b(completed|finished|done|tapos|humana)\b/i.test(lower)) {
    if (!done.length) return { message: T.completedNone }
    return {
      message: T.completed({
        count: done.length,
        list: done
          .slice(-5)
          .reverse()
          .map((task) => `• ${task.title}`)
          .join('\n'),
      }),
    }
  }

  if (
    /\b(today|due now|on my plate|agenda|ngayon|karon)\b/i.test(lower) &&
    !/\b(tomorrow|bukas|ugma)\b/i.test(lower)
  ) {
    if (!dueToday.length && !overdue.length) {
      return { message: T.todayClear }
    }
    let message = dueToday.length
      ? T.today({
          count: dueToday.length,
          list: lines(dueToday.sort(sortTasks), today, lang),
        })
      : T.todayClear
    if (overdue.length) {
      message += T.todayOverdue({
        list: overdue
          .sort(sortTasks)
          .map((task) => `“${task.title}”`)
          .join(', '),
      })
    }
    return { message }
  }

  const when = parseWhen(text, today)
  if (when.date) {
    const list = tasks.filter((task) => task.dueDate === when.date).sort(sortTasks)
    if (!list.length) {
      return { message: T.dayNone({ when: localDate(when.date, today, lang) }) }
    }
    return {
      message: T.day({
        when: localDate(when.date, today, lang),
        list: lines(list, today, lang),
      }),
    }
  }

  if (
    /\b(summary|overview|how am i doing|status|everything|kabuuan|kahimtang)\b/i.test(
      lower
    )
  ) {
    if (!tasks.length) return { message: T.summaryEmpty }
    const next = upcoming.sort(sortTasks)[0]
    return {
      message: T.summary({
        open: open.length,
        today: dueToday.length,
        overdue: overdue.length,
        done: done.length,
        next: next
          ? { title: next.title, when: localDate(next.dueDate, today, lang) }
          : null,
      }),
    }
  }

  if (/\bnotes?\b/i.test(lower)) {
    const withNotes = open.filter((task) => task.notes)
    if (!withNotes.length) return { message: T.taskNotesEmpty }
    return {
      message: T.taskNotes({
        list: withNotes
          .slice(0, 6)
          .map((task) => `• ${task.title}: ${task.notes}`)
          .join('\n'),
      }),
    }
  }

  if (dueToday.length) {
    return { message: T.fallbackDueToday({ count: dueToday.length }) }
  }

  return { message: T.fallback }
}
