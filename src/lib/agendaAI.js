import { parseDateKey, sortTasks, toDateKey, todayStr } from '../hooks/useTasks'
import { addDays, parseTime, parseWhen } from './parseWhen'
import { formatTimeRange } from './time'
import { parseNoteToTasks } from './noteParser'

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
      'I keep an eye on your agenda, notes, quotes and focus time:\n' +
      '• “What is due today?”\n' +
      '• “Add call the studio tomorrow at high priority”\n' +
      '• “Read my notes” or “Open note groceries”\n' +
      '• “Summarize my notes”\n' +
      '• “Organize my notes”\n' +
      '• “Motivate me”\n' +
      '• “Plan my day”',
    greetingClear: ({ name } = {}) =>
      `Hi${name ? `, ${name}` : ''}. Your agenda is clear. What can I do for you?`,
    greeting: ({ bits, name }) =>
      `Hi${name ? `, ${name}` : ''}. You have ${bits}. What can I do for you?`,
    howAreYou: ({ bits }) =>
      `I'm well — quiet, caffeinated, and keeping watch.${bits ? ` ${bits}` : ''} What's on your mind?`,
    whoAmI: ({ name }) =>
      `I'm ${name}, your agenda keeper. I live inside My Peace, so I can read your tasks, notes, quotes, focus time and your profile — and I only use them to help you.`,
    profileEmpty:
      "I don't know much about you yet. Open Your profile and tell me your name and a little about you.",
    profileAbout: ({ name, about }) =>
      `${name ? `You're ${name}.` : ''}${name && about ? '\n\n' : ''}${
        about || 'You have not written an about section yet.'
      }`,
    myName: ({ name }) => `You're ${name}.`,
    nameSaved: ({ name }) => `Nice to meet you, ${name}. I'll remember that.`,
    bye: 'Go gently. I will keep the light on here.',
    jokes: [
      'Why did the calendar take a nap? It had too many dates.',
      'I tried to organize my thoughts, but they asked for an extension.',
      'My favourite kind of task is the one that is already done.',
    ],
    motivate: ({ text, author }) =>
      `“${text}”${author ? ` — ${author}` : ''}\n\nOne small step still counts.`,
    quotesList: ({ count, lines }) =>
      `You have ${plural(count, 'quote')} on the wall:\n${lines}`,
    quotesEmpty:
      'No quotes on the wall yet. Add one in Motivation, or ask me to motivate you.',
    notesEmpty: 'The board is empty. Say “Note: …” and I will save it.',
    notesList: ({ count, lines }) =>
      `Here is what is on your board (${plural(count, 'note')}):\n${lines}`,
    andMore: ({ count }) => `\n…and ${count} more.`,
    noteFound: ({ title, body }) => `“${title}”:\n${body}`,
    noteNotFound: ({ query }) => `I could not find a note matching “${query}”.`,
    notesSearchNone: ({ query }) => `No note mentions “${query}”.`,
    notesSummary: ({ count, pinned, newest, keywords }) =>
      `You have ${plural(count, 'note')}${pinned ? `, ${pinned} pinned` : ''}. Most recently touched: “${newest}”.` +
      (keywords.length ? `\nCommon threads: ${keywords.join(', ')}.` : ''),
    notesSummaryEmpty:
      'The board is empty, so there is nothing to summarize yet.',
    organizeNotes: ({ count, notesCount, lines }) =>
      `I found ${plural(count, 'task')} in ${plural(notesCount, 'note')} and added them to your agenda:\n${lines}`,
    organizeAllClear:
      'Everything I found in your notes is already on your agenda.',
    organizeNothingInNote: ({ title }) =>
      `I could not find any task-like lines in “${title}”.`,
    pinnedWord: 'pinned',
    focusStats: ({ count, todayMin, totalMin }) =>
      `Focus time today: ${todayMin} min. All time: ${totalMin} min across ${plural(count, 'session')}.`,
    focusNone:
      'No focus sessions yet. Open Study Hub and start the timer; I will keep count.',
    appStats: ({
      open,
      today,
      overdue,
      done,
      notesCount,
      quotesCount,
      photos,
      focusMin,
      archived,
      trashCount,
    }) =>
      `Here is the shape of things:\n` +
      `• Agenda: ${plural(open, 'open task')}, ${today} due today, ${overdue} overdue, ${done} done\n` +
      `• Notes: ${notesCount}\n• Quotes: ${quotesCount}\n• Photos: ${photos}\n• Focus: ${focusMin} min\n` +
      `• Archive: ${archived} · Trash: ${trashCount}`,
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
    recurrence: { daily: 'daily', weekly: 'weekly', monthly: 'monthly', yearly: 'yearly' },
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
      'Binabantayan ko ang agenda, nota, quotes at focus time mo:\n' +
      '• “Ano ang gagawin ngayon?”\n' +
      '• “Idagdag ang tawag sa studio bukas”\n' +
      '• “Basaha ang mga nota ko” o “Buksan ang nota groceries”\n' +
      '• “Ibuod ang mga nota ko”\n' +
      '• “Ayusin ang mga nota ko”\n' +
      '• “Palakasin ang loob ko”\n' +
      '• “Plano para sa araw ko”',
    greetingClear: ({ name } = {}) =>
      `Kumusta${name ? `, ${name}` : ''}. Malinis ang agenda mo. Ano ang maitutulong ko?`,
    greeting: ({ bits, name }) =>
      `Kumusta${name ? `, ${name}` : ''}. May ${bits} ka. Ano ang maitutulong ko?`,
    howAreYou: ({ bits }) =>
      `Mabuti naman — tahimik at nagbabantay.${bits ? ` ${bits}` : ''} Ano ang nasa isip mo?`,
    whoAmI: ({ name }) =>
      `Ako si ${name}, ang tagapag-alaga ng agenda mo. Nakatira ako sa My Peace, kaya nababasa ko ang mga gawain, nota, quotes, focus time at profile mo — para lang matulungan ka.`,
    profileEmpty:
      'Wala pa akong masyadong alam tungkol sa iyo. Buksan ang Your profile at sabihin ang pangalan mo at kaunti tungkol sa iyo.',
    profileAbout: ({ name, about }) =>
      `${name ? `Ikaw si ${name}.` : ''}${name && about ? '\n\n' : ''}${
        about || 'Wala ka pang isinulat na about.'
      }`,
    myName: ({ name }) => `Ikaw si ${name}.`,
    nameSaved: ({ name }) => `Kinagagalak kitang makilala, ${name}. Tatandaan ko iyan.`,
    bye: 'Dahan-dahan lang. Nandito lang ako.',
    jokes: [
      'Bakit natulog ang kalendaryo? Sobra ang dates niya.',
      'Sinubukan kong ayusin ang isip ko, pero humingi ng extension.',
      'Paborito kong gawain ang tapos na.',
    ],
    motivate: ({ text, author }) =>
      `“${text}”${author ? ` — ${author}` : ''}\n\nMalaki ang isang maliit na hakbang.`,
    quotesList: ({ count, lines }) =>
      `May ${count} kang quote sa wall:\n${lines}`,
    quotesEmpty:
      'Wala pang quote sa wall. Magdagdag sa Motivation, o hilingin mo akong magpalakas ng loob.',
    notesEmpty: 'Walang laman ang board. Sabihin ang “Note: …” at itatago ko.',
    notesList: ({ count, lines }) =>
      `Heto ang nasa board mo (${count} nota):\n${lines}`,
    andMore: ({ count }) => `\n…at ${count} pa.`,
    noteFound: ({ title, body }) => `“${title}”:\n${body}`,
    noteNotFound: ({ query }) => `Wala akong makitang nota na “${query}”.`,
    notesSearchNone: ({ query }) => `Walang notang tumutukoy sa “${query}”.`,
    notesSummary: ({ count, pinned, newest, keywords }) =>
      `May ${count} kang nota${pinned ? `, ${pinned} naka-pin` : ''}. Pinakahuling na-edit: “${newest}”.` +
      (keywords.length ? `\nMadalas na paksa: ${keywords.join(', ')}.` : ''),
    notesSummaryEmpty: 'Walang laman ang board, kaya wala pang buod.',
    organizeNotes: ({ count, notesCount, lines }) =>
      `Nakahanap ako ng ${count} gawain sa ${notesCount} nota at idinagdag ko sa agenda mo:\n${lines}`,
    organizeAllClear:
      'Nasa agenda mo na ang lahat ng nahanap ko sa mga nota mo.',
    organizeNothingInNote: ({ title }) =>
      `Wala akong nakitang linya na parang gawain sa “${title}”.`,
    pinnedWord: 'naka-pin',
    focusStats: ({ count, todayMin, totalMin }) =>
      `Focus ngayon: ${todayMin} min. Kabuuan: ${totalMin} min sa ${count} session.`,
    focusNone:
      'Wala pang focus session. Buksan ang Study Hub at simulan ang timer; bibilangin ko.',
    appStats: ({
      open,
      today,
      overdue,
      done,
      notesCount,
      quotesCount,
      photos,
      focusMin,
      archived,
      trashCount,
    }) =>
      `Heto ang kabuuan:\n` +
      `• Agenda: ${open} bukas na gawain, ${today} ngayon, ${overdue} nalampasan, ${done} tapos\n` +
      `• Nota: ${notesCount}\n• Quotes: ${quotesCount}\n• Larawan: ${photos}\n• Focus: ${focusMin} min\n` +
      `• Archive: ${archived} · Trash: ${trashCount}`,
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
    recurrence: { daily: 'araw-araw', weekly: 'linggo-linggo', monthly: 'buwan-buwan', yearly: 'taun-taon' },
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
      'Gibantayan nako ang agenda, nota, quotes ug focus time nimo:\n' +
      '• “Unsa ang buhaton karon?”\n' +
      '• “Idugang ang tawag sa studio ugma”\n' +
      '• “Basaha akong mga nota” o “Ablihi ang nota groceries”\n' +
      '• “I-summarize akong mga nota”\n' +
      '• “Han-ayon akong mga nota”\n' +
      '• “Dasigi ko”\n' +
      '• “Plano para sa adlaw”',
    greetingClear: ({ name } = {}) =>
      `Kumusta${name ? `, ${name}` : ''}. Limpyo ang imong agenda. Unsa akong matabang?`,
    greeting: ({ bits, name }) =>
      `Kumusta${name ? `, ${name}` : ''}. Naa kay ${bits}. Unsa akong matabang?`,
    howAreYou: ({ bits }) =>
      `Maayo ra — hilom ug nagbantay.${bits ? ` ${bits}` : ''} Unsa ang naa sa imong hunahuna?`,
    whoAmI: ({ name }) =>
      `Ako si ${name}, ang tagapag-alaga sa imong agenda. Naa ko sa My Peace, busa mabasa nako ang imong buluhaton, nota, quotes, focus time ug profile — para lang matabangan ka.`,
    profileEmpty:
      'Wala pa koy daghan nahibaw-an bahin nimo. Ablihi ang Your profile ug isulti ang imong ngalan ug gamay bahin nimo.',
    profileAbout: ({ name, about }) =>
      `${name ? `Ikaw si ${name}.` : ''}${name && about ? '\n\n' : ''}${
        about || 'Wala pa kay nasulat nga about.'
      }`,
    myName: ({ name }) => `Ikaw si ${name}.`,
    nameSaved: ({ name }) => `Nalipay ko nga makaila nimo, ${name}. Hinumdoman nako na.`,
    bye: 'Hinay-hinay lang. Ania lang ko.',
    jokes: [
      'Ngano natulog ang kalendaryo? Sobra ka daghan ang dates.',
      'Gisulayan nako han-ay ang akong hunahuna, pero nangayo og extension.',
      'Paborito nako nga buluhaton ang nahuman na.',
    ],
    motivate: ({ text, author }) =>
      `“${text}”${author ? ` — ${author}` : ''}\n\nAng gamay nga lakang, dakô gihapon.`,
    quotesList: ({ count, lines }) =>
      `Naa kay ${count} ka quote sa wall:\n${lines}`,
    quotesEmpty:
      'Wala pa’y quote sa wall. Idugang sa Motivation, o hangyoa ko nga dasigon ka.',
    notesEmpty: 'Walay sulod ang board. Isulti ang “Note: …” ug itago nako.',
    notesList: ({ count, lines }) =>
      `Ania ang naa sa imong board (${count} ka nota):\n${lines}`,
    andMore: ({ count }) => `\n…ug ${count} pa.`,
    noteFound: ({ title, body }) => `“${title}”:\n${body}`,
    noteNotFound: ({ query }) => `Wala koy nakit-an nga nota nga “${query}”.`,
    notesSearchNone: ({ query }) => `Walay nota nga naghisgot sa “${query}”.`,
    notesSummary: ({ count, pinned, newest, keywords }) =>
      `Naa kay ${count} ka nota${pinned ? `, ${pinned} naka-pin` : ''}. Pinakabag-o: “${newest}”.` +
      (keywords.length ? `\nKasagarang tema: ${keywords.join(', ')}.` : ''),
    notesSummaryEmpty: 'Walay sulod ang board, busa wala pa’y summary.',
    organizeNotes: ({ count, notesCount, lines }) =>
      `Nakita nako ang ${count} ka buluhaton sa ${notesCount} ka nota ug gidugang sa imong agenda:\n${lines}`,
    organizeAllClear:
      'Naa na sa imong agenda ang tanan nakita nako sa imong mga nota.',
    organizeNothingInNote: ({ title }) =>
      `Wala koy nakit-an nga linya nga murag buluhaton sa “${title}”.`,
    pinnedWord: 'naka-pin',
    focusStats: ({ count, todayMin, totalMin }) =>
      `Focus karon: ${todayMin} min. Tanan: ${totalMin} min sa ${count} ka session.`,
    focusNone:
      'Wala pa’y focus session. Ablihi ang Study Hub ug sugdi ang timer; ihap nako.',
    appStats: ({
      open,
      today,
      overdue,
      done,
      notesCount,
      quotesCount,
      photos,
      focusMin,
      archived,
      trashCount,
    }) =>
      `Ania ang kahimtang:\n` +
      `• Agenda: ${open} ka bukas nga buluhaton, ${today} karon, ${overdue} nalapas, ${done} humana\n` +
      `• Nota: ${notesCount}\n• Quotes: ${quotesCount}\n• Mga litrato: ${photos}\n• Focus: ${focusMin} min\n` +
      `• Archive: ${archived} · Trash: ${trashCount}`,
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
    recurrence: { daily: 'adlaw-adlaw', weekly: 'semana-semana', monthly: 'bulan-bulan', yearly: 'tuig-tuig' },
    todayWord: 'karon',
    tomorrowWord: 'ugma',
    high: 'taas', medium: 'tunga', low: 'ubos',
  },
}

const FALLBACK_QUOTES = {
  en: 'One small step still counts.',
  tl: 'Malaki ang isang maliit na hakbang.',
  ceb: 'Ang gamay nga lakang, dakô gihapon.',
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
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
      if (task.startTime)
        bits.push(` · ${formatTimeRange(task.startTime, task.endTime)}`)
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

function parseAddCommand(input, today, lang) {
  let rest = input.replace(
    /^(please\s+)?(add|create|schedule|remind me to|remember to|i need to|i have to|new task|idagdag|dagdagan|gawin|alalahanin|i-schedule|i-note|ilista|idugang|dugang|buhat|hinumdumi|iiskedyul)\b[:,]?\s*/i,
    ''
  )
  rest = rest.replace(/^(a\s+)?(new\s+)?(task|gawain|buluhaton)\s+(to\s+)?/i, '')

  const when = parseWhen(rest, today)
  rest = when.rest

  const time = parseTime(rest)
  rest = time.rest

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
  } else if (
    /\b(every year|yearly|annually|taun-taon|tuig-tuig)\b/i.test(rest)
  ) {
    recurrence = 'yearly'
    rest = rest.replace(
      /\b(every year|yearly|annually|taun-taon|tuig-tuig)\b/gi,
      ' '
    )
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
    startTime: time.start,
    endTime: time.end,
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

function greetingBits(lang, dueCount, overdueCount) {
  const bits = []
  if (lang === 'tl') {
    if (dueCount) bits.push(`${dueCount} gawain ngayon`)
    if (overdueCount) bits.push(`${overdueCount} nalampasan`)
  } else if (lang === 'ceb') {
    if (dueCount) bits.push(`${dueCount} buluhaton karon`)
    if (overdueCount) bits.push(`${overdueCount} nalapas`)
  } else {
    if (dueCount) bits.push(`${dueCount} due today`)
    if (overdueCount) bits.push(`${overdueCount} overdue`)
  }
  return bits.join(lang === 'en' ? ' and ' : lang === 'tl' ? ' at ' : ' ug ')
}

function statusBits(lang, dueCount, overdueCount) {
  const bits = []
  if (lang === 'tl') {
    if (dueCount) bits.push(`May ${dueCount} kang gawain ngayon.`)
    if (overdueCount) bits.push(`May ${overdueCount} kang nalampasan.`)
  } else if (lang === 'ceb') {
    if (dueCount) bits.push(`Naa kay ${dueCount} ka buluhaton karon.`)
    if (overdueCount) bits.push(`Naa kay ${overdueCount} ka nalapas.`)
  } else {
    if (dueCount) bits.push(`You have ${plural(dueCount, 'task')} due today.`)
    if (overdueCount) {
      bits.push(
        `${plural(overdueCount, 'task')} ${
          overdueCount === 1 ? 'is' : 'are'
        } overdue.`
      )
    }
  }
  return bits.join(' ')
}

function findNote(query, notes) {
  const needle = query.trim().toLowerCase()
  if (!needle) return null

  let best = null
  let bestScore = 0
  for (const note of notes) {
    const title = String(note.title ?? '').toLowerCase()
    const body = String(note.body ?? '').toLowerCase()
    let score = 0
    if (title === needle) score = 100
    else if (title.includes(needle)) score = 80
    else if (needle.includes(title) && title.length > 2) score = 50
    else if (body.includes(needle)) score = 40
    if (score > bestScore) {
      best = note
      bestScore = score
    }
  }
  return bestScore >= 40 ? best : null
}

function noteTitle(note) {
  const title = String(note.title ?? '').trim()
  if (title) return title
  const firstLine = String(note.body ?? '').trim().split('\n')[0].trim()
  return firstLine.slice(0, 48) || 'Untitled note'
}

function noteSnippet(note, max = 120) {
  return String(note.body ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

const NOTE_STOPWORDS = new Set(
  (
    'the and for with that this from have has had are was were you your our their ' +
    'they them then than into over under about after before when what which while ' +
    'just very can will would should could note notes task tasks thing things today ' +
    'tomorrow also more most some any all but not its it’s im i’m dont don’t'
  ).split(' ')
)

function noteKeywords(notes) {
  const counts = new Map()
  for (const note of notes) {
    const words =
      `${note.title ?? ''} ${note.body ?? ''}`.toLowerCase().match(/[a-z]{4,}/g) ?? []
    for (const word of words) {
      if (NOTE_STOPWORDS.has(word)) continue
      counts.set(word, (counts.get(word) ?? 0) + 1)
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([word]) => word)
}

function focusMinutes(sessions) {
  return sessions.reduce((total, session) => total + (session.minutes ?? 0), 0)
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

export function getAssistantReply(
  input,
  tasks,
  today = todayStr(),
  notes = [],
  context = {}
) {
  const text = String(input ?? '').trim()
  const lower = text.toLowerCase()
  const lang = detectLanguage(text)
  const T = TEXT[lang]
  const profileName = String(context.profile?.name ?? '').trim()
  const profileAbout = String(context.profile?.about ?? '').trim()
  const botName = String(context.profile?.botName ?? '').trim() || 'Stoiz'
  const firstName = profileName.split(/\s+/)[0] ?? ''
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

  // Turn tasks written inside notes into agenda items.
  if (
    /\b(organi[sz]e|ayusin|i-organize|iayos|han-ay|hanay|systematize)\b/i.test(
      lower
    ) &&
    /\b(notes?|nota|board|mga nota)\b/i.test(lower)
  ) {
    if (!notes.length) return { message: T.notesEmpty }

    const query = stripEdges(
      text
        .replace(
          /\b(please|organi[sz]e|ayusin|i-organize|iayos|han-ay|hanay|systematize|my|the|all|mga|ko|akong|aong|notes?|note|nota|board)\b/gi,
          ' '
        )
    )
    const target = query ? findNote(query, notes) : null
    const sourceNotes = target ? [target] : notes

    const seen = new Set(
      tasks.map((task) => task.title.trim().toLowerCase()).filter(Boolean)
    )
    const picked = []
    for (const note of sourceNotes) {
      for (const candidate of parseNoteToTasks(note.body, today)) {
        const key = candidate.title.trim().toLowerCase()
        if (!key || seen.has(key)) continue
        seen.add(key)
        picked.push(candidate)
        if (picked.length >= 40) break
      }
      if (picked.length >= 40) break
    }

    if (!picked.length) {
      return {
        message: target
          ? T.organizeNothingInNote({ title: noteTitle(target) })
          : T.organizeAllClear,
      }
    }

    const preview = picked.slice(0, 8).map((task) => `• ${task.title}`).join('\n')
    return {
      message: T.organizeNotes({
        count: picked.length,
        notesCount: sourceNotes.length,
        lines:
          preview +
          (picked.length > 8
            ? T.andMore({ count: picked.length - 8 })
            : ''),
      }),
      action: { type: 'addTasks', tasks: picked },
    }
  }

  // Reading, searching and summarizing notes. "Task notes" and count questions
  // fall through to their own handlers.
  if (
    /\b(notes?|nota|mga nota|board)\b/i.test(lower) &&
    !/\btask notes?\b/i.test(lower) &&
    !/\b(how many|ilan|pila)\b/i.test(lower)
  ) {
    if (!notes.length) return { message: T.notesEmpty }

    const ordered = [...notes].sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1
      return String(b.updatedAt ?? b.createdAt).localeCompare(
        String(a.updatedAt ?? a.createdAt)
      )
    })

    if (/\b(summar\w*|sum up|buod|ibuod|sumaryo|katingbanan)\b/i.test(lower)) {
      const keywords = noteKeywords(notes)
      return {
        message: T.notesSummary({
          count: notes.length,
          pinned: notes.filter((note) => note.pinned).length,
          newest: noteTitle(ordered[0]),
          keywords,
        }),
      }
    }

    const wantedQuery = stripEdges(
      text
        .replace(
          /^(please\s+)?(find|search|look for|where is|locate|hanapin|pangitaa|pangita|open|read|show|see|tell me about|basaha|ipakita|buksan)\b/i,
          ' '
        )
        .replace(
          /\b(what'?s|what is|ano ang|unsa ang|inside|laman|sulod)\b/gi,
          ' '
        )
        .replace(
          /\b(my|the|a|an|about|for|on|in|regarding|with|notes?|note|nota|mga|board|ko|akong|aong|ang|ng|sa|ug)\b/gi,
          ' '
        )
    )
    const wantsSearch = /\b(find|search|look for|where|hanapin|pangitaa|pangita)\b/i.test(
      lower
    )
    const wantsSpecific =
      /\b(open|read|show|see|tell me about|what'?s in|what is in|inside|laman|sulod|basaha|buksan|ipakita)\b/i.test(
        lower
      )

    if ((wantsSearch || wantsSpecific) && wantedQuery) {
      const found = findNote(wantedQuery, notes)
      if (found) {
        const body = String(found.body ?? '')
        return {
          message: T.noteFound({
            title: noteTitle(found),
            body: body.slice(0, 1500) + (body.length > 1500 ? '…' : ''),
          }),
        }
      }
      return { message: T.noteNotFound({ query: wantedQuery }) }
    }

    const newest = ordered.slice(0, 8)
    const lines = newest
      .map((note) => {
        const snippet = noteSnippet(note)
        return `• ${noteTitle(note)}${
          note.pinned ? ` (${T.pinnedWord})` : ''
        }${snippet ? ` — ${snippet}` : ''}`
      })
      .join('\n')
    return {
      message: T.notesList({
        count: notes.length,
        lines:
          lines +
          (ordered.length > newest.length
            ? T.andMore({ count: ordered.length - newest.length })
            : ''),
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
    if (parsed.startTime)
      extras.push(formatTimeRange(parsed.startTime, parsed.endTime))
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

  if (
    /\b(how are you|how'?s it going|how have you been|kumusta ka|kamusta ka|musta ka|kumusta na|musta na)\b/i.test(
      lower
    )
  ) {
    return {
      message: T.howAreYou({
        bits: statusBits(lang, dueToday.length, overdue.length),
      }),
    }
  }

  if (
    /\b(who are you|what are you|your name|who is stoiz|sino ka|ano ka|kinsa ka|unsa ka)\b/i.test(
      lower
    ) ||
    (botName !== 'Stoiz' &&
      lower.includes(botName.toLowerCase()) &&
      /\b(who|what)\b/i.test(lower))
  ) {
    return { message: T.whoAmI({ name: botName }) }
  }

  // The profile: name, about you, and setting a name by chat.
  if (
    /\b(what'?s my name|what is my name|do you know my name|ano (ang )?pangalan ko|unsa (ang )?akong ngalan)\b/i.test(
      lower
    )
  ) {
    return { message: profileName ? T.myName({ name: profileName }) : T.profileEmpty }
  }

  if (
    /\b(about me|who am i|my profile|know about me|what do you know|tungkol sa akin|kinsa ko)\b/i.test(
      lower
    )
  ) {
    if (!profileName && !profileAbout) return { message: T.profileEmpty }
    const about =
      profileAbout.length > 1200
        ? `${profileAbout.slice(0, 1200)}…`
        : profileAbout
    return { message: T.profileAbout({ name: profileName, about }) }
  }

  const nameMatch = text.match(
    /\b(?:my name is|call me|you can call me|pangalan ko(?: ay)?|akong ngalan(?: kay)?)\s+([\p{L}][\p{L}'.-]*(?:\s+[\p{L}][\p{L}'.-]*){0,2})/iu
  )
  if (nameMatch) {
    const rawName = stripEdges(nameMatch[1]).replace(
      /\b(and|but|because|who|im|i)\b.*$/i,
      ''
    )
    const newName = capitalize(stripEdges(rawName))
    if (newName) {
      return {
        message: T.nameSaved({ name: newName }),
        action: { type: 'updateProfile', profile: { name: newName } },
      }
    }
  }

  if (/^(bye|goodbye|good night|goodnight|see you|paalam|babay)\b/i.test(lower)) {
    return { message: T.bye }
  }

  if (
    /\b(joke|jokes|make me laugh|something funny|biro|patawa|kataw-anan)\b/i.test(
      lower
    )
  ) {
    const jokes = T.jokes ?? TEXT.en.jokes
    return { message: jokes[Math.floor(Math.random() * jokes.length)] }
  }

  const quotePool = (context.quotes ?? []).filter((quote) => quote?.text)
  if (
    /\b(motivat\w*|inspir\w*|encourag\w*|palakasin|dasig|ganahan|quote me)\b/i.test(
      lower
    )
  ) {
    const pick = quotePool.length
      ? quotePool[Math.floor(Math.random() * quotePool.length)]
      : { text: FALLBACK_QUOTES[lang], author: botName }
    return {
      message: T.motivate({ text: pick.text, author: pick.author }),
    }
  }

  if (/\b(quotes?|sipi|kinutlo)\b/i.test(lower)) {
    if (!quotePool.length) return { message: T.quotesEmpty }
    return {
      message: T.quotesList({
        count: quotePool.length,
        lines: quotePool
          .slice(-8)
          .reverse()
          .map(
            (quote) =>
              `• “${quote.text}”${quote.author ? ` — ${quote.author}` : ''}`
          )
          .join('\n'),
      }),
    }
  }

  if (
    /\b(focus|focused|deep work|study time|pomodoro|pokus)\b/i.test(lower)
  ) {
    const sessions = context.sessions ?? []
    if (!sessions.length) return { message: T.focusNone }
    const todayMin = sessions
      .filter(
        (session) =>
          session.endedAt && toDateKey(new Date(session.endedAt)) === today
      )
      .reduce((sum, session) => sum + (session.minutes ?? 0), 0)
    return {
      message: T.focusStats({
        count: sessions.length,
        todayMin,
        totalMin: focusMinutes(sessions),
      }),
    }
  }

  if (
    /\b(help|commands|what can you do|ano ang kaya mo|unsa ang kaya nimo|tulong|tabang)\b/i.test(
      lower
    )
  ) {
    return { message: T.help }
  }

  if (
    /^(hi|hello|hey|yo|good morning|good afternoon|good evening|kumusta|musta|maayong buntag|maayong adlaw|maayong gabii|magandang umaga|magandang gabi)\b/i.test(
      lower
    )
  ) {
    const bits = greetingBits(lang, dueToday.length, overdue.length)
    return {
      message: bits
        ? T.greeting({ bits, name: firstName })
        : T.greetingClear({ name: firstName }),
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
    /\b(summary|summar\w*|overview|how am i doing|status|everything|how many|kabuuan|kahimtang|ibuod)\b/i.test(
      lower
    )
  ) {
    const sessions = context.sessions ?? []
    const quotesCount = (context.quotes ?? []).length
    const photos = context.images ?? 0
    if (
      !tasks.length &&
      !notes.length &&
      !quotesCount &&
      !sessions.length &&
      !photos
    ) {
      return { message: T.summaryEmpty }
    }
    return {
      message: T.appStats({
        open: open.length,
        today: dueToday.length,
        overdue: overdue.length,
        done: done.length,
        notesCount: notes.length,
        quotesCount,
        photos,
        focusMin: focusMinutes(sessions),
        archived: context.archivedCount ?? 0,
        trashCount: context.trashCount ?? 0,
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
