import { parseDateKey } from '../hooks/useTasks'

export const PRIORITY_META = {
  high: {
    label: 'High priority',
    short: 'High',
    dot: 'bg-wine-700',
    bar: 'bg-wine-700',
  },
  medium: {
    label: 'Medium priority',
    short: 'Medium',
    dot: 'bg-amber-500',
    bar: 'bg-amber-500/80',
  },
  low: {
    label: 'Low priority',
    short: 'Low',
    dot: 'bg-wine-400',
    bar: 'bg-wine-400/80',
  },
  none: {
    label: 'No priority',
    short: 'No priority',
    dot: 'bg-wine-300',
    bar: 'bg-wine-300/80',
  },
}

export const HEAT_LEVELS = [
  'bg-wine-600/10',
  'bg-wine-600/25',
  'bg-wine-600/45',
  'bg-wine-600/65',
  'bg-wine-700',
]

export const CHIP_TONES = {
  done: 'border-wine-600/20 bg-wine-600/10 text-wine-700',
  overdue: 'border-red-700/20 bg-red-600/10 text-red-700',
  open: 'border-amber-600/25 bg-amber-500/10 text-amber-800',
}

export function plural(count, word, pluralWord) {
  return `${count} ${count === 1 ? word : pluralWord || `${word}s`}`
}

export function formatMinutes(total) {
  const mins = Math.round(Number(total) || 0)
  if (mins < 60) return `${mins}m`
  const hours = Math.floor(mins / 60)
  const rest = mins % 60
  return rest ? `${hours}h ${rest}m` : `${hours}h`
}

export function formatSpokenMinutes(total) {
  const mins = Math.round(Number(total) || 0)
  const hours = Math.floor(mins / 60)
  const rest = mins % 60
  if (!hours) return plural(mins, 'minute')
  if (!rest) return plural(hours, 'hour')
  return `${plural(hours, 'hour')} ${plural(rest, 'minute')}`
}

export function formatPercent(part, whole) {
  return whole ? Math.round((part / whole) * 100) : 0
}

export function shortDate(key) {
  if (!key) return ''
  return parseDateKey(key).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

export function formatDay(key) {
  if (!key) return ''
  return parseDateKey(key).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function formatRange(start, end) {
  if (!start || !end) return ''
  return `${shortDate(start)} \u2013 ${shortDate(end)}`
}

export function formatSessionTime(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function longestRun(items, predicate) {
  let best = 0
  let current = 0
  items.forEach((item) => {
    if (predicate(item)) {
      current += 1
      if (current > best) best = current
    } else {
      current = 0
    }
  })
  return best
}

export function Hero({ value, suffix, caption, note }) {
  return (
    <div className="mb-4">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-serif text-5xl font-semibold leading-none tracking-tight text-wine-900 sm:text-6xl">
          {value}
        </span>
        {suffix && (
          <span className="font-serif text-xl font-medium text-wine-600">
            {suffix}
          </span>
        )}
      </div>
      {caption && (
        <p className="mt-2 text-sm font-medium text-wine-800">{caption}</p>
      )}
      {note && (
        <p className="mt-1 text-xs leading-relaxed text-wine-600">{note}</p>
      )}
    </div>
  )
}

export function Notice({ children }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-wine-600/15 bg-wine-600/[0.06] px-4 py-3.5">
      <span
        aria-hidden="true"
        className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-wine-600/10 text-wine-600"
      >
        <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
          <path
            d="M8 1.6l1.3 4.1L13.4 7l-4.1 1.3L8 12.4 6.7 8.3 2.6 7l4.1-1.3L8 1.6Z"
            fill="currentColor"
            opacity="0.85"
          />
        </svg>
      </span>
      <div className="min-w-0">
        <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-wine-500">
          What this tells you
        </p>
        <p className="mt-1 text-xs leading-relaxed text-wine-800 sm:text-[13px]">
          {children}
        </p>
      </div>
    </div>
  )
}

export function Tiles({ items, className = '' }) {
  return (
    <dl className={`grid grid-cols-2 gap-2 sm:grid-cols-4 ${className}`}>
      {items.map((item) => (
        <div
          key={item.label}
          className="min-w-0 rounded-2xl border border-white/60 bg-white/35 px-3.5 py-3"
        >
          <dt className="text-[9px] font-semibold uppercase tracking-[0.16em] text-wine-500">
            {item.label}
          </dt>
          <dd
            className={`mt-1 break-words font-serif font-semibold leading-tight tabular-nums ${
              item.small ? 'text-base sm:text-lg' : 'text-xl sm:text-2xl'
            } ${item.tone || 'text-wine-900'}`}
          >
            {item.value}
          </dd>
          {item.hint && (
            <p className="mt-1 text-[10px] leading-snug text-wine-500">
              {item.hint}
            </p>
          )}
        </div>
      ))}
    </dl>
  )
}

export function DetailSection({ title, meta, children, className = '' }) {
  return (
    <div className={`mt-5 ${className}`}>
      <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-wine-600">
          {title}
        </h3>
        {meta && <span className="text-[10px] text-wine-500">{meta}</span>}
      </div>
      {children}
    </div>
  )
}

export function EmptyNote({ children }) {
  return (
    <p className="rounded-2xl border border-dashed border-wine-400/30 bg-white/20 px-4 py-6 text-center text-xs leading-relaxed text-wine-600">
      {children}
    </p>
  )
}

export function StatusChip({ tone = 'open', children }) {
  return (
    <span
      className={`flex-shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] ${
        CHIP_TONES[tone] || CHIP_TONES.open
      }`}
    >
      {children}
    </span>
  )
}

export function BigRing({ value, label }) {
  const size = 140
  const stroke = 11
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const safe = Math.max(0, Math.min(100, value))
  const offset = circumference * (1 - safe / 100)

  return (
    <div className="relative flex h-[140px] w-[140px] flex-shrink-0 items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-wine-600/12"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-wine-600"
        />
      </svg>
      <span className="absolute font-serif text-3xl font-semibold tabular-nums text-wine-900">
        {label ?? `${Math.round(safe)}%`}
      </span>
    </div>
  )
}

export function DetailBars({ entries, field, tone = 'wine', unit = '' }) {
  if (!entries?.length) return null
  const max = Math.max(1, ...entries.map((entry) => Number(entry[field]) || 0))
  const dense = entries.length > 14
  const color =
    tone === 'focus'
      ? 'bg-gradient-to-t from-amber-500/75 to-amber-300/90'
      : 'bg-gradient-to-t from-wine-700 to-wine-500'
  const empty = tone === 'focus' ? 'bg-amber-500/15' : 'bg-wine-600/12'
  const first = entries[0]
  const last = entries[entries.length - 1]
  const axisLabel = (entry) =>
    entry.days > 1 ? shortDate(entry.label) : shortDate(entry.key)

  return (
    <div>
      <div className="flex h-44 items-end gap-[2px] sm:gap-1.5">
        {entries.map((entry) => {
          const raw = Number(entry[field]) || 0
          const value = Math.round(raw)
          const height = raw > 0 ? Math.max(8, Math.round((raw / max) * 100)) : 3
          const label =
            entry.days > 1
              ? `Week of ${shortDate(entry.label)}`
              : formatDay(entry.label || entry.key)
          return (
            <div
              key={entry.key}
              title={`${label}: ${value}${unit ? ` ${unit}` : ''}`}
              className="flex h-full min-w-0 flex-1 items-end justify-center"
            >
              <div
                className="flex w-full flex-col items-center justify-end"
                style={{ height: `${height}%` }}
              >
                {!dense && raw > 0 && (
                  <span className="mb-1 text-[8px] font-semibold leading-none tabular-nums text-wine-600">
                    {value}
                  </span>
                )}
                <div
                  className={`w-full flex-1 rounded-t-[3px] ${
                    raw > 0 ? color : empty
                  }`}
                />
              </div>
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex justify-between gap-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-wine-400">
        <span>{axisLabel(first)}</span>
        <span>{axisLabel(last)}</span>
      </div>
    </div>
  )
}
