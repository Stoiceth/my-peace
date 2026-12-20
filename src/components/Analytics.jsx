import { useCallback, useMemo, useState } from 'react'
import { todayStr } from '../hooks/useTasks'
import {
  RANGES,
  bucketSeries,
  buildAnalytics,
} from '../lib/analytics'
import InsightDetail from './InsightDetail'

const PRIORITY_META = {
  high: { label: 'High', bar: 'bg-wine-700', dot: 'bg-wine-700' },
  medium: { label: 'Medium', bar: 'bg-amber-500/80', dot: 'bg-amber-500' },
  low: { label: 'Low', bar: 'bg-wine-400/80', dot: 'bg-wine-400' },
  none: { label: 'No priority', bar: 'bg-wine-300/60', dot: 'bg-wine-300' },
}

const HEAT_LEVELS = [
  'bg-wine-600/10',
  'bg-wine-600/25',
  'bg-wine-600/45',
  'bg-wine-600/65',
  'bg-wine-700',
]

function formatMinutes(total) {
  if (total < 60) return `${total}m`
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`
}

function shortDate(key) {
  return new Date(`${key}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

function ExpandBadge() {
  return (
    <span
      aria-hidden="true"
      className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border border-white/60 bg-white/35 text-wine-500 transition-colors group-hover:bg-white/70 group-hover:text-wine-800"
    >
      <svg className="h-2.5 w-2.5" viewBox="0 0 12 12" fill="none">
        <path
          d="M4.5 2H2v2.5M7.5 10H10V7.5M2 2l3 3M10 10 7 7"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

// Insights box: the shell is a still hover target while the frame zooms
// on hover. Its content animations are driven by .view-enter in CSS, so
// they only play when the Insights section mounts. A full-bleed button opens
// the detailed read-out for the box.
function Box({
  as: Shell = 'div',
  className = '',
  frameClassName = '',
  onOpen,
  openLabel,
  insightId,
  children,
}) {
  return (
    <Shell className={`zoom-shell ${className}`}>
      <div className={`zoom-frame group relative ${frameClassName}`}>
        {children}
        {onOpen && (
          <button
            type="button"
            onClick={onOpen}
            aria-label={openLabel}
            data-insight-box={insightId}
            className="absolute inset-0 z-10 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/60 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-100"
            style={{ borderRadius: 'inherit' }}
          />
        )}
      </div>
    </Shell>
  )
}

function Card({
  title,
  hint,
  children,
  className = '',
  onOpen,
  insightId,
  openLabel,
}) {
  return (
    <Box
      as="section"
      className={className}
      frameClassName="zoom-frame--card glass rounded-[1.75rem] p-5"
      onOpen={onOpen}
      insightId={insightId}
      openLabel={openLabel || `Open ${title} details`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-serif text-lg font-semibold leading-tight text-wine-900">
          {title}
        </h2>
        <div className="flex flex-shrink-0 items-center gap-2">
          {hint && (
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-wine-500">
              {hint}
            </p>
          )}
          <ExpandBadge />
        </div>
      </div>
      {children}
    </Box>
  )
}

function Stat({ label, value, hint, onOpen, insightId }) {
  return (
    <Box
      frameClassName="zoom-frame--stat glass rounded-2xl px-4 py-3.5"
      onOpen={onOpen}
      insightId={insightId}
      openLabel={`Open ${label} details`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="fx-rise text-[9px] font-semibold uppercase tracking-[0.18em] text-wine-600">
          {label}
        </p>
        <ExpandBadge />
      </div>
      <p
        className="fx-rise mt-1.5 font-serif text-2xl font-semibold leading-none tabular-nums text-wine-900"
        style={{ '--fx-delay': '70ms' }}
      >
        {value}
      </p>
      {hint && (
        <p
          className="fx-rise mt-1.5 text-[10px] text-wine-500"
          style={{ '--fx-delay': '140ms' }}
        >
          {hint}
        </p>
      )}
    </Box>
  )
}

function Bars({ entries, field, tone = 'wine' }) {
  const max = Math.max(1, ...entries.map((entry) => entry[field]))
  const color = tone === 'focus' ? 'bg-amber-500/70' : 'bg-wine-600/75'
  const empty = tone === 'focus' ? 'bg-amber-500/15' : 'bg-wine-600/15'
  // Keep the full stagger under ~360ms no matter how many bars there are.
  const step = Math.min(30, Math.round(360 / Math.max(1, entries.length)))

  return (
    <>
      <div className="mt-3 flex h-24 items-end gap-[2px]" aria-hidden="true">
        {entries.map((entry, index) => {
          const value = entry[field]
          const height = value > 0 ? Math.max(7, Math.round((value / max) * 100)) : 3
          return (
            <div
              key={entry.key}
              className="flex h-full flex-1 items-end"
              title={`${entry.label ?? entry.key}: ${value}`}
            >
              <div
                className={`fx-bar w-full rounded-t-[2px] transition-colors ${
                  value > 0 ? color : empty
                }`}
                style={{
                  height: `${height}%`,
                  '--fx-delay': `${index * step}ms`,
                }}
              />
            </div>
          )
        })}
      </div>
      <div
        className="fx-rise mt-1.5 flex justify-between text-[9px] uppercase tracking-[0.1em] text-wine-400"
        style={{ '--fx-delay': '80ms' }}
      >
        <span>{shortDate(entries[0]?.label ?? '')}</span>
        <span>{shortDate(entries[entries.length - 1]?.key ?? '')}</span>
      </div>
    </>
  )
}

function Ring({ value }) {
  const size = 96
  const stroke = 9
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const safe = Math.max(0, Math.min(100, value))
  const offset = circumference * (1 - safe / 100)

  return (
    <div className="relative flex h-24 w-24 items-center justify-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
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
          className="fx-ring stroke-wine-600"
          style={{
            '--ring-from': circumference,
            '--ring-to': offset,
            '--fx-delay': '60ms',
          }}
        />
      </svg>
      <span
        className="fx-rise absolute font-serif text-xl font-semibold tabular-nums text-wine-900"
        style={{ '--fx-delay': '300ms' }}
      >
        {Math.round(safe)}%
      </span>
    </div>
  )
}

export default function Analytics({
  tasks = [],
  sessions = [],
  notes = [],
  images = [],
  quotes = [],
}) {
  const [rangeId, setRangeId] = useState('week')
  const [openInsight, setOpenInsight] = useState(null)
  const closeInsight = useCallback(() => setOpenInsight(null), [])
  const range = RANGES.find((entry) => entry.id === rangeId) ?? RANGES[0]
  const today = todayStr()

  const data = useMemo(
    () =>
      buildAnalytics({
        tasks,
        sessions,
        notes,
        images,
        quotes,
        today,
        days: range.days,
      }),
    [tasks, sessions, notes, images, quotes, today, range.days]
  )

  const bucketSize = range.days > 30 ? 7 : 1
  const chartSeries = useMemo(
    () => bucketSeries(data.series, bucketSize),
    [data.series, bucketSize]
  )

  const ringValue =
    data.rate ??
    (data.completed + data.open > 0
      ? Math.round((data.completed / (data.completed + data.open)) * 100)
      : 0)
  const maxPriority = Math.max(1, ...data.priorities.map((entry) => entry.count))
  const maxWorkload = Math.max(
    1,
    ...data.workload.map((entry) => entry.open + entry.done)
  )

  function exportCsv() {
    const header = 'date,tasks_created,tasks_completed,tasks_due,focus_minutes'
    const rows = data.series.map((entry) =>
      [entry.key, entry.created, entry.completed, entry.due, entry.focus].join(',')
    )
    const blob = new Blob([[header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `my-peace-insights-${range.days}d-${today}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <header className="fx-stagger mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.4em] text-cream-200/70">
            Insights
          </p>
          <h1 className="font-serif text-4xl font-semibold leading-none tracking-tight text-cream-100 sm:text-5xl">
            Steady by the numbers
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream-200/80">
            What your tasks, deadlines and focus time say about your days —
            counted on this device.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {RANGES.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => setRangeId(entry.id)}
              aria-pressed={entry.id === rangeId}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                entry.id === rangeId
                  ? 'bg-gradient-to-b from-wine-600 to-wine-800 text-cream-100 shadow-[0_8px_18px_-10px_rgba(58,0,12,0.8)]'
                  : 'border border-white/50 bg-white/20 text-cream-100 hover:bg-white/30'
              }`}
            >
              {entry.label}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          label="Completed"
          value={data.completed}
          hint={`${data.created} created`}
          insightId="completed"
          onOpen={() => setOpenInsight('completed')}
        />
        <Stat
          label="Focus time"
          value={formatMinutes(data.focusMinutes)}
          hint={`${data.focusSessions} session${data.focusSessions === 1 ? '' : 's'}`}
          insightId="focus-time"
          onOpen={() => setOpenInsight('focus-time')}
        />
        <Stat
          label="Completion"
          value={data.rate === null ? '—' : `${data.rate}%`}
          hint={
            data.dueInRange
              ? `${data.dueDone}/${data.dueInRange} due done`
              : 'nothing due yet'
          }
          insightId="completion"
          onOpen={() => setOpenInsight('completion')}
        />
        <Stat
          label="Streak"
          value={`${data.streak}d`}
          hint={`${data.activeDays}/${data.days} active days`}
          insightId="streak"
          onOpen={() => setOpenInsight('streak')}
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card
          title="Tasks completed"
          hint={bucketSize === 7 ? 'per week' : 'per day'}
          insightId="tasks-completed"
          onOpen={() => setOpenInsight('tasks-completed')}
        >
          <Bars entries={chartSeries} field="completed" />
        </Card>

        <Card
          title="Focus time"
          hint={bucketSize === 7 ? 'minutes · per week' : 'minutes · per day'}
          insightId="focus-chart"
          onOpen={() => setOpenInsight('focus-chart')}
        >
          <Bars entries={chartSeries} field="focus" tone="focus" />
        </Card>

        <Card
          title="Completion rate"
          hint={`${range.label.toLowerCase()}`}
          insightId="completion-rate"
          onOpen={() => setOpenInsight('completion-rate')}
        >
          <div className="mt-3 flex items-center gap-5">
            <Ring value={ringValue} />
            <dl className="grid flex-1 grid-cols-2 gap-x-3 gap-y-2 text-xs">
              {[
                {
                  label: 'Open now',
                  value: data.open,
                  tone: 'text-wine-900',
                },
                {
                  label: 'Overdue',
                  value: data.overdue,
                  tone: data.overdue ? 'text-red-700' : 'text-wine-900',
                },
                {
                  label: 'Due today',
                  value: data.dueToday,
                  tone: 'text-wine-900',
                },
                {
                  label: 'High priority',
                  value: data.highPriority,
                  tone: 'text-wine-900',
                },
              ].map((entry, index) => (
                <div
                  key={entry.label}
                  className="fx-rise"
                  style={{ '--fx-delay': `${140 + index * 55}ms` }}
                >
                  <dt className="text-[9px] font-semibold uppercase tracking-[0.14em] text-wine-500">
                    {entry.label}
                  </dt>
                  <dd
                    className={`mt-0.5 font-serif text-lg font-semibold leading-none ${entry.tone}`}
                  >
                    {entry.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Card>

        <Card
          title="Weekly rhythm"
          hint="by weekday"
          insightId="weekly-rhythm"
          onOpen={() => setOpenInsight('weekly-rhythm')}
        >
          <div className="mt-4 flex h-24 items-end gap-2" aria-hidden="true">
            {data.weekday.map((day, index) => {
              const max = Math.max(1, ...data.weekday.map((entry) => entry.completed))
              const height = day.completed
                ? Math.max(8, Math.round((day.completed / max) * 100))
                : 3
              return (
                <div
                  key={day.index}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                  title={`${day.name}: ${day.completed} done`}
                >
                  <div
                    className={`fx-bar w-full rounded-t-[3px] ${
                      day.completed ? 'bg-wine-600/70' : 'bg-wine-600/12'
                    }`}
                    style={{
                      height: `${height}%`,
                      '--fx-delay': `${index * 40}ms`,
                    }}
                  />
                  <span
                    className="fx-rise text-[9px] font-semibold uppercase text-wine-500"
                    style={{ '--fx-delay': `${index * 40 + 80}ms` }}
                  >
                    {day.label}
                  </span>
                </div>
              )
            })}
          </div>
        </Card>

        <Card
          title="Next 7 days"
          hint="open tasks"
          insightId="next-7-days"
          onOpen={() => setOpenInsight('next-7-days')}
        >
          <div className="mt-4 space-y-1.5">
            {data.workload.map((day, index) => {
              const total = day.open + day.done
              return (
                <div
                  key={day.key}
                  className="fx-rise flex items-center gap-2 text-xs"
                  style={{ '--fx-delay': `${index * 45}ms` }}
                >
                  <span
                    className={`w-16 flex-shrink-0 tabular-nums ${
                      index === 0 ? 'font-semibold text-wine-900' : 'text-wine-600'
                    }`}
                  >
                    {index === 0 ? 'Today' : shortDate(day.key)}
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-wine-600/10">
                    <div
                      className="fx-seg flex h-full"
                      style={{
                        width: `${Math.round((total / maxWorkload) * 100)}%`,
                        '--fx-delay': `${index * 45 + 60}ms`,
                      }}
                    >
                      <div
                        className="h-full bg-wine-600/75"
                        style={{ width: total ? `${(day.open / total) * 100}%` : '0%' }}
                      />
                      <div
                        className="h-full bg-wine-300/70"
                        style={{ width: total ? `${(day.done / total) * 100}%` : '0%' }}
                      />
                    </div>
                  </div>
                  <span className="w-6 text-right text-[10px] tabular-nums text-wine-600">
                    {total || ''}
                  </span>
                </div>
              )
            })}
          </div>
          <p
            className="fx-rise mt-2 text-[9px] uppercase tracking-[0.12em] text-wine-400"
            style={{ '--fx-delay': '260ms' }}
          >
            dark = open · light = done
          </p>
        </Card>

        <Card
          title="Consistency"
          hint="last 12 weeks"
          insightId="consistency"
          onOpen={() => setOpenInsight('consistency')}
        >
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
            <div className="grid w-full min-w-0 grid-flow-col grid-cols-12 grid-rows-7 gap-1 sm:flex-1 sm:gap-1.5">
              {data.heat.map((day, index) => {
                const col = Math.floor(index / 7)
                const row = index % 7
                return (
                  <span
                    key={day.key}
                    title={`${shortDate(day.key)} · ${day.level ? `level ${day.level}` : 'quiet'}`}
                    className={`fx-cell aspect-square w-full rounded-[3px] sm:rounded-[4px] ${HEAT_LEVELS[day.level]}`}
                    style={{ '--fx-delay': `${(col + row) * 18}ms` }}
                  />
                )
              })}
            </div>
            <div
              className="fx-rise flex shrink-0 items-center gap-1 text-[9px] uppercase tracking-[0.1em] text-wine-400"
              style={{ '--fx-delay': '260ms' }}
            >
              less
              {HEAT_LEVELS.map((level, index) => (
                <span
                  key={index}
                  className={`h-2.5 w-2.5 rounded-[3px] ${level}`}
                />
              ))}
              more
            </div>
          </div>
        </Card>

        <Card
          title="Open by priority"
          insightId="open-by-priority"
          onOpen={() => setOpenInsight('open-by-priority')}
        >
          <ul className="mt-4 space-y-2">
            {data.priorities.map((entry, index) => {
              const meta = PRIORITY_META[entry.level]
              return (
                <li
                  key={entry.level}
                  className="fx-rise flex items-center gap-2 text-xs"
                  style={{ '--fx-delay': `${index * 55}ms` }}
                >
                  <span className={`h-1.5 w-1.5 flex-shrink-0 rounded-full ${meta.dot}`} />
                  <span className="w-20 flex-shrink-0 text-wine-700">{meta.label}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-wine-600/10">
                    <div
                      className={`fx-seg h-full ${meta.bar}`}
                      style={{
                        width: `${Math.round((entry.count / maxPriority) * 100)}%`,
                        '--fx-delay': `${index * 55 + 60}ms`,
                      }}
                    />
                  </div>
                  <span className="w-5 text-right tabular-nums text-wine-600">
                    {entry.count}
                  </span>
                </li>
              )
            })}
          </ul>
        </Card>
      </div>

      <Card
        title="What I notice"
        className="mt-5"
        insightId="what-i-notice"
        onOpen={() => setOpenInsight('what-i-notice')}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <ul className="mt-1 min-w-0 flex-1 space-y-2">
            {data.insights.length ? (
              data.insights.map((line, index) => (
                <li
                  key={line}
                  className="fx-rise flex items-start gap-2 text-xs leading-relaxed text-wine-700"
                  style={{ '--fx-delay': `${index * 60}ms` }}
                >
                  <span className="mt-1.5 h-1 w-1 flex-shrink-0 rounded-full bg-wine-500" />
                  {line}
                </li>
              ))
            ) : (
              <li className="fx-rise text-xs text-wine-600">
                Nothing stands out yet. Add tasks and a focus session.
              </li>
            )}
          </ul>
          <button
            type="button"
            onClick={exportCsv}
            className="relative z-20 inline-flex flex-shrink-0 items-center gap-1.5 rounded-full border border-wine-600/25 bg-white/40 px-3.5 py-2 text-[11px] font-semibold text-wine-800 transition-colors hover:bg-white/70"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M8 1.5v8M4.5 6L8 9.5 11.5 6M2.5 12v1.5h11V12"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Download CSV
          </button>
        </div>
        <p
          className="fx-rise mt-3 text-[10px] text-wine-500"
          style={{ '--fx-delay': '200ms' }}
        >
          {data.extra.notes} notes · {data.extra.images} photos ·{' '}
          {data.extra.quotes} quotes
        </p>
      </Card>

      {openInsight && (
        <InsightDetail
          id={openInsight}
          data={data}
          chartSeries={chartSeries}
          range={range}
          onClose={closeInsight}
          onExport={exportCsv}
        />
      )}
    </div>
  )
}
