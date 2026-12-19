import { useBotName } from '../lib/profileContext'
import { HeartIcon, NotesIcon } from './JournalIcons'

const TABS = [
  {
    id: 'notes',
    label: 'Notes',
    icon: NotesIcon,
    eyebrow: 'Notes & Motivation',
    title: 'The board',
    copy: (botName) =>
      `Loose thoughts, lists, and little reminders. ${botName} can read them, and one tap turns a note into agenda tasks.`,
    count: ({ notes }) => `${notes} note${notes === 1 ? '' : 's'}`,
  },
  {
    id: 'motivation',
    label: 'Motivation',
    icon: HeartIcon,
    eyebrow: 'Notes & Motivation',
    title: 'Reasons to keep going',
    copy: () =>
      'A wall of small reminders and the faces behind them. Add your own words, or a photo of the people who make the work worth it.',
    count: ({ quotes, photos }) =>
      `${quotes} quote${quotes === 1 ? '' : 's'} · ${photos} photo${photos === 1 ? '' : 's'}`,
  },
]

// One home for the notes board and the motivation wall. Instead of two dock
// icons, the dock has a single entry and this sticky glass toolbar switches
// between the two views inside the section.
export default function Journal({
  tab = 'notes',
  onSwitch,
  noteCount = 0,
  quoteCount = 0,
  photoCount = 0,
  children,
}) {
  const botName = useBotName()
  const active = TABS.find((entry) => entry.id === tab) ?? TABS[0]
  const counts = { notes: noteCount, quotes: quoteCount, photos: photoCount }

  return (
    <div>
      <div className="sticky top-2 z-30 mb-5 flex">
        <div
          role="group"
          aria-label="Switch between Notes and Motivation"
          className="glass fx-rise flex w-full max-w-md items-center gap-1 rounded-full p-1.5 sm:w-auto"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const selected = active.id === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (!selected) onSwitch?.(id)
                }}
                aria-pressed={selected}
                className={`inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/60 sm:min-h-9 sm:flex-none ${
                  selected
                    ? 'bg-gradient-to-b from-wine-600 to-wine-800 text-cream-100 shadow-[0_10px_22px_-12px_rgba(58,0,12,0.85),inset_0_1px_0_rgba(255,255,255,0.22)]'
                    : 'text-wine-700 hover:bg-white/55'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            )
          })}
        </div>
      </div>

      <header className="fx-stagger mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.4em] text-cream-200/70">
            {active.eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold leading-none tracking-tight text-cream-100 sm:text-5xl">
            {active.title}
          </h1>
          <p className="mt-3 max-w-xl text-sm text-cream-200/80">
            {active.copy(botName)}
          </p>
        </div>
        <p className="rounded-full border border-white/25 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream-200/70">
          {active.count(counts)}
        </p>
      </header>

      <div role="region" aria-label={`${active.label} panel`}>
        {children}
      </div>
    </div>
  )
}
