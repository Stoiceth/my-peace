import { parseDateKey } from '../hooks/useTasks'
import {
  DetailSection,
  EmptyNote,
  HEAT_LEVELS,
  Hero,
  Notice,
  PRIORITY_META,
  Tiles,
  formatDay,
  formatMinutes,
  formatRange,
  longestRun,
  plural,
  shortDate,
} from './insightUi'

function workloadLabel(key, index) {
  if (index === 0) return 'Today'
  return parseDateKey(key).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function WeeklyRhythmDetail({ data }) {
  const rows = data.weekday.map((day) => ({
    ...day,
    avg: day.days ? day.completed / day.days : 0,
  }))
  const totalCompleted = rows.reduce((sum, day) => sum + day.completed, 0)
  const totalFocus = rows.reduce((sum, day) => sum + day.focus, 0)
  const busiest = [...rows].sort((a, b) => b.avg - a.avg)[0]
  const focusBest = [...rows].sort((a, b) => b.focus - a.focus)[0]
  const hasTasks = totalCompleted > 0
  const hasFocus = totalFocus > 0
  const maxCompleted = Math.max(1, ...rows.map((day) => day.completed))
  const notice =
    !hasTasks && !hasFocus
      ? 'No tasks completed or focus logged yet in this range. Your weekday pattern will appear as you go.'
      : `${
          hasTasks
            ? `${busiest.name} is your strongest day for finished tasks - ${busiest.avg.toFixed(1)} tasks a day on average, ${plural(busiest.completed, 'task')} in total.`
            : 'No tasks were completed yet.'
        }${
          hasFocus
            ? ` ${focusBest.name} leads focus time with ${formatMinutes(focusBest.focus)}.`
            : ''
        }`

  return (
    <>
      <Hero
        value={hasTasks ? busiest.name : '\u2014'}
        caption={
          hasTasks
            ? `${busiest.avg.toFixed(1)} tasks a day on average`
            : 'No finished tasks yet'
        }
        note={`Completed tasks across weekdays in this range \u00b7 ${plural(totalCompleted, 'task')} completed.`}
      />
      <Notice>{notice}</Notice>
      <Tiles
        className="mt-4"
        items={[
          {
            label: 'Busiest weekday',
            value: hasTasks ? busiest.name : '\u2014',
            hint: hasTasks
              ? `${plural(busiest.completed, 'task')} completed`
              : 'no data yet',
            small: true,
          },
          {
            label: 'Tasks completed',
            value: totalCompleted,
            hint: `over ${plural(data.days, 'day')}`,
          },
          {
            label: 'Focus logged',
            value: formatMinutes(totalFocus),
            hint: hasFocus ? `${focusBest.name} leads` : 'no sessions yet',
          },
          {
            label: 'Avg per day',
            value: (totalCompleted / data.days).toFixed(1),
            hint: 'tasks per calendar day',
          },
        ]}
      />

      <DetailSection
        title="Weekday by weekday"
        meta="completed · focus · average"
      >
        <ul className="space-y-1.5">
          {rows.map((day) => (
            <li
              key={day.index}
              className="rounded-2xl border border-white/60 bg-white/35 px-3.5 py-2.5"
            >
              <div className="flex items-baseline justify-between gap-3">
                <span
                  className={`text-xs font-medium ${
                    day.completed ? 'text-wine-900' : 'text-wine-500'
                  }`}
                >
                  {day.name}
                </span>
                <span className="flex-shrink-0 text-[10px] tabular-nums text-wine-600">
                  {plural(day.completed, 'task')} done
                  {day.focus > 0 ? ` \u00b7 ${formatMinutes(day.focus)} focus` : ''}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-wine-600/10">
                <div
                  className="h-full rounded-full bg-wine-600/75"
                  style={{
                    width: day.completed
                      ? `${Math.max(
                          5,
                          Math.round((day.completed / maxCompleted) * 100)
                        )}%`
                      : '0%',
                  }}
                />
              </div>
              <p className="mt-1.5 text-[10px] text-wine-500">
                {day.avg.toFixed(1)} tasks/day average ·{' '}
                {plural(day.days, 'day')} in range
                {day.focus > 0 ? ` \u00b7 ${formatMinutes(day.focus / day.days)} focus/day` : ''}
              </p>
            </li>
          ))}
        </ul>
      </DetailSection>
    </>
  )
}

export function Next7DaysDetail({ data }) {
  const { workload, overdue, dueToday } = data
  const totalOpen = workload.reduce((sum, day) => sum + day.open, 0)
  const totalDone = workload.reduce((sum, day) => sum + day.done, 0)
  const maxTotal = Math.max(
    1,
    ...workload.map((day) => day.open + day.done)
  )
  const busiest = [...workload].sort(
    (a, b) => b.open + b.done - (a.open + a.done)
  )[0]
  const busiestIndex = busiest ? workload.indexOf(busiest) : 0
  const busiestTotal = busiest ? busiest.open + busiest.done : 0
  const busiestLabel =
    busiest && busiestTotal > 0 ? workloadLabel(busiest.key, busiestIndex) : null
  const notice =
    totalOpen + totalDone === 0
      ? `The next 7 days are clear.${
          overdue
            ? ` ${plural(overdue, 'task')} ${
                overdue === 1 ? 'is' : 'are'
              } still overdue from earlier - reschedule or finish ${
                overdue === 1 ? 'it' : 'them'
              } to keep the week light.`
            : ' A quiet week is a good time to plan something gentle.'
        }`
      : `${busiestLabel} is the fullest day with ${plural(busiestTotal, 'task')} due (${busiest.open} open, ${busiest.done} done). ${totalOpen} open ${
          totalOpen === 1 ? 'task is' : 'tasks are'
        } due across the next 7 days.${
          overdue
            ? ` ${plural(overdue, 'task')} ${
                overdue === 1 ? 'is' : 'are'
              } already overdue and worth rescheduling first.`
            : ''
        }`

  return (
    <>
      <Hero
        value={totalOpen}
        suffix={totalOpen === 1 ? 'open task' : 'open tasks'}
        caption={`Due in the next 7 days${
          totalDone ? ` \u00b7 ${totalDone} already done` : ''
        }`}
        note={`${dueToday} due today \u00b7 ${overdue} overdue right now.`}
      />
      <Notice>{notice}</Notice>
      <Tiles
        className="mt-4"
        items={[
          { label: 'Open next 7 days', value: totalOpen, hint: 'still to do' },
          {
            label: 'Done next 7 days',
            value: totalDone,
            hint: 'already finished',
          },
          {
            label: 'Heaviest day',
            value: busiestLabel || '\u2014',
            hint: busiestLabel ? `${plural(busiestTotal, 'task')} due` : 'nothing due',
            small: true,
          },
          {
            label: 'Overdue now',
            value: overdue,
            hint: overdue ? 'reschedule first' : 'nothing late',
            tone: overdue ? 'text-red-700' : 'text-wine-900',
          },
        ]}
      />

      <DetailSection title="Day by day" meta="open vs done">
        <ul className="space-y-1.5">
          {workload.map((day, index) => {
            const total = day.open + day.done
            const openTitles = day.openTasks || []
            const doneTitles = day.doneTasks || []
            const moreOpen = Math.max(0, openTitles.length - 3)
            const moreDone = Math.max(0, doneTitles.length - 3)
            return (
              <li
                key={day.key}
                className="rounded-2xl border border-white/60 bg-white/35 px-3.5 py-2.5"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span
                    className={`text-xs ${
                      index === 0
                        ? 'font-semibold text-wine-900'
                        : 'text-wine-700'
                    }`}
                  >
                    {workloadLabel(day.key, index)}
                  </span>
                  <span className="flex-shrink-0 text-[10px] tabular-nums text-wine-600">
                    {day.open} open · {day.done} done
                  </span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-wine-600/10">
                  <div
                    className="flex h-full"
                    style={{
                      width: total
                        ? `${Math.max(6, Math.round((total / maxTotal) * 100))}%`
                        : '0%',
                    }}
                  >
                    {day.open > 0 && (
                      <div
                        className="h-full bg-wine-600/80"
                        style={{ width: `${(day.open / total) * 100}%` }}
                      />
                    )}
                    {day.done > 0 && (
                      <div
                        className="h-full bg-wine-300/80"
                        style={{ width: `${(day.done / total) * 100}%` }}
                      />
                    )}
                  </div>
                </div>
                {openTitles.length > 0 ? (
                  <p className="mt-1.5 text-[10px] leading-relaxed text-wine-600">
                    {openTitles.slice(0, 3).join(' \u00b7 ')}
                    {moreOpen ? ` \u00b7 +${moreOpen} more` : ''}
                  </p>
                ) : doneTitles.length > 0 ? (
                  <p className="mt-1.5 text-[10px] leading-relaxed text-wine-500">
                    Done: {doneTitles.slice(0, 3).join(' \u00b7 ')}
                    {moreDone ? ` \u00b7 +${moreDone} more` : ''}
                  </p>
                ) : (
                  <p className="mt-1.5 text-[10px] text-wine-400">Clear</p>
                )}
              </li>
            )
          })}
        </ul>
        <p className="mt-2 flex items-center gap-3 text-[9px] uppercase tracking-[0.12em] text-wine-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-[2px] bg-wine-600/80" />
            open
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-[2px] bg-wine-300/80" />
            done
          </span>
        </p>
      </DetailSection>
    </>
  )
}

export function ConsistencyDetail({ data }) {
  const heat = data.heat || []
  const totalDays = heat.length || 84
  const active = heat.filter((day) => day.level > 0)
  const activeCount = active.length
  const quietCount = totalDays - activeCount
  const longest = longestRun(heat, (day) => day.level > 0)
  const busiest = [...heat].sort((a, b) => b.count - a.count)[0]
  const busiestHas = busiest && busiest.count > 0
  const busiestDate = busiestHas
    ? parseDateKey(busiest.key).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      })
    : '\u2014'
  const leading = heat.length
    ? (parseDateKey(heat[0].key).getDay() + 6) % 7
    : 0
  const cells = [...Array(leading).fill(null), ...heat]
  const weeks = Math.max(1, Math.ceil(cells.length / 7))
  const levelCounts = HEAT_LEVELS.map(
    (_, index) => heat.filter((day) => day.level === index).length
  )
  const activePct = Math.round((activeCount / totalDays) * 100)
  const notice =
    activeCount === 0
      ? 'No activity in the last 12 weeks yet. Completed tasks and focus sessions will begin to color this map.'
      : `You showed up on ${activeCount} of ${totalDays} days (${activePct}%), with a longest run of ${plural(longest, 'day')}.${
          busiestHas
            ? ` ${formatDay(busiest.key)} was your fullest day, with tasks or focus time logged.`
            : ''
        }`

  return (
    <>
      <Hero
        value={activeCount}
        suffix={`of ${totalDays} active days`}
        caption="Last 12 weeks of showing up"
        note={`${activePct}% of days had a finished task or focus session.`}
      />
      <Notice>{notice}</Notice>
      <Tiles
        className="mt-4"
        items={[
          {
            label: 'Active days',
            value: `${activeCount}/${totalDays}`,
            hint: 'last 12 weeks',
          },
          {
            label: 'Longest streak',
            value: `${longest}d`,
            hint: 'within 12 weeks',
          },
          {
            label: 'Fullest day',
            value: busiestDate,
            hint: busiestHas ? 'most activity logged' : 'no activity yet',
            small: true,
          },
          {
            label: 'Quiet days',
            value: quietCount,
            hint: quietCount ? 'rest is part of it' : 'all 84 days active',
          },
        ]}
      />

      <DetailSection
        title="12-week activity map"
        meta={formatRange(heat[0]?.key, heat[heat.length - 1]?.key)}
      >
        <div className="rounded-2xl border border-white/60 bg-white/30 p-3.5">
          <div className="flex gap-1.5">
            <div className="grid w-4 flex-shrink-0 grid-rows-7 gap-1 text-[8px] font-semibold uppercase leading-none text-wine-400">
              {['M', '', 'W', '', 'F', '', 'S'].map((label, index) => (
                <span key={index} className="flex items-center">
                  {label}
                </span>
              ))}
            </div>
            <div
              className="grid min-w-0 flex-1 gap-1"
              style={{
                gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))`,
                gridTemplateRows: 'repeat(7, minmax(0, 1fr))',
                gridAutoFlow: 'column',
              }}
            >
              {cells.map((day, index) =>
                day ? (
                  <span
                    key={day.key}
                    title={`${formatDay(day.key)}: ${
                      day.count > 0
                        ? `${Math.round(day.count * 10) / 10} activity`
                        : 'quiet day'
                    }`}
                    className={`aspect-square w-full rounded-[4px] ${
                      HEAT_LEVELS[day.level]
                    }`}
                  />
                ) : (
                  <span
                    key={`pad-${index}`}
                    aria-hidden="true"
                    className="aspect-square w-full"
                  />
                )
              )}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[9px] uppercase tracking-[0.1em] text-wine-400">
            <span>Each square is a day</span>
            <span className="flex items-center gap-1.5">
              Less
              {HEAT_LEVELS.map((level, index) => (
                <span
                  key={index}
                  title={`${levelCounts[index]} ${
                    levelCounts[index] === 1 ? 'day' : 'days'
                  }`}
                  className={`h-2.5 w-2.5 rounded-[3px] ${level}`}
                />
              ))}
              More
            </span>
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-wine-500">
            {levelCounts[0]} quiet · {levelCounts[1]} light ·{' '}
            {levelCounts[2]} steady · {levelCounts[3]} busy ·{' '}
            {levelCounts[4]} fullest {levelCounts[4] === 1 ? 'day' : 'days'}.
          </p>
        </div>
      </DetailSection>
    </>
  )
}

export function OpenByPriorityDetail({ data }) {
  const rows = data.priorities.map((entry) => ({
    ...entry,
    meta: PRIORITY_META[entry.level] || PRIORITY_META.none,
  }))
  const total = rows.reduce((sum, row) => sum + row.count, 0)
  const high = rows.find((row) => row.level === 'high') || { count: 0 }
  const overdueCount = rows.reduce(
    (sum, row) => sum + row.tasks.filter((task) => task.overdue).length,
    0
  )
  const dueTodayCount = rows.reduce(
    (sum, row) => sum + row.tasks.filter((task) => task.dueToday).length,
    0
  )
  const highPct = total ? Math.round((high.count / total) * 100) : 0
  const notice =
    total === 0
      ? 'No open tasks right now. Add a task with a priority to see how your open work is weighted.'
      : high.count > 0
        ? `${highPct}% of your ${plural(total, 'open task')} ${
            high.count === 1 ? 'is' : 'are'
          } high priority (${high.count}).${
            overdueCount
              ? ` ${plural(overdueCount, 'open task')} ${
                  overdueCount === 1 ? 'is' : 'are'
                } already overdue - reschedule those first.`
              : dueTodayCount
                ? ` ${plural(dueTodayCount, 'task')} due today.`
                : ' Nothing is overdue right now.'
          }`
        : `Nothing is marked high priority right now.${
            dueTodayCount ? ` ${plural(dueTodayCount, 'task')} due today.` : ''
          }${overdueCount ? ` ${plural(overdueCount, 'task')} overdue.` : ''}`

  return (
    <>
      <Hero
        value={total}
        suffix={total === 1 ? 'open task' : 'open tasks'}
        caption={
          high.count
            ? `${high.count} high priority (${highPct}%)`
            : 'No high-priority tasks open'
        }
        note={`${overdueCount} overdue \u00b7 ${dueTodayCount} due today.`}
      />
      <Notice>{notice}</Notice>
      <Tiles
        className="mt-4"
        items={[
          {
            label: 'Open total',
            value: total,
            hint: 'not archived or done',
          },
          {
            label: 'High priority',
            value: high.count,
            hint: `${highPct}% of open work`,
            tone: high.count ? 'text-wine-800' : 'text-wine-900',
          },
          {
            label: 'Overdue open',
            value: overdueCount,
            hint: overdueCount ? 'needs a new date' : 'nothing late',
            tone: overdueCount ? 'text-red-700' : 'text-wine-900',
          },
          {
            label: 'Due today',
            value: dueTodayCount,
            hint: "on today's list",
          },
        ]}
      />

      <DetailSection title="Priority breakdown" meta={plural(total, 'open task')}>
        <ul className="space-y-2">
          {rows.map((row) => {
            const pct = total ? Math.round((row.count / total) * 100) : 0
            return (
              <li
                key={row.level}
                className="rounded-2xl border border-white/60 bg-white/35 px-3.5 py-3"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`h-2 w-2 flex-shrink-0 rounded-full ${row.meta.dot}`}
                  />
                  <span className="text-xs font-medium text-wine-900">
                    {row.meta.label}
                  </span>
                  <span className="ml-auto text-[10px] tabular-nums text-wine-600">
                    {row.count} open · {pct}%
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-wine-600/10">
                  <div
                    className={`h-full rounded-full ${row.meta.bar}`}
                    style={{
                      width: row.count ? `${Math.max(5, pct)}%` : '0%',
                    }}
                  />
                </div>
                {row.tasks.length > 0 && (
                  <ul className="mt-2.5 space-y-1.5 border-t border-wine-600/10 pt-2.5">
                    {row.tasks.slice(0, 4).map((task) => (
                      <li
                        key={task.id}
                        className="flex items-center justify-between gap-2 text-[11px]"
                      >
                        <span className="min-w-0 flex-1 truncate text-wine-800">
                          {task.title}
                        </span>
                        <span
                          className={`flex-shrink-0 text-[9px] font-semibold uppercase tracking-[0.08em] ${
                            task.overdue
                              ? 'text-red-700'
                              : task.dueToday
                                ? 'text-amber-800'
                                : 'text-wine-500'
                          }`}
                        >
                          {task.overdue
                            ? `Overdue \u00b7 ${shortDate(task.dueDate)}`
                            : task.dueToday
                              ? 'Due today'
                              : task.dueDate
                                ? `Due ${shortDate(task.dueDate)}`
                                : 'No date'}
                        </span>
                      </li>
                    ))}
                    {row.tasks.length > 4 && (
                      <li className="text-[10px] text-wine-500">
                        + {row.tasks.length - 4} more{' '}
                        {row.meta.short.toLowerCase()} tasks
                      </li>
                    )}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      </DetailSection>
    </>
  )
}

export function WhatINoticeDetail({ data, onExport }) {
  const insights = data.insights || []
  const extra = data.extra || { notes: 0, images: 0, quotes: 0 }
  const rangeHint =
    data.days === 7 ? 'this week' : data.days === 30 ? 'this month' : 'this quarter'

  return (
    <>
      <Hero
        value={insights.length}
        suffix={insights.length === 1 ? 'observation' : 'observations'}
        caption="Patterns found in this range"
        note="Drawn only from the tasks, deadlines and focus sessions counted on this device."
      />
      {insights.length ? (
        <ol className="space-y-2.5">
          {insights.map((line, index) => (
            <li
              key={`${index}-${line}`}
              className="flex items-start gap-3 rounded-2xl border border-white/60 bg-white/35 px-4 py-3.5"
            >
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-wine-600/10 font-serif text-sm font-semibold text-wine-700">
                {index + 1}
              </span>
              <p className="min-w-0 pt-0.5 text-[13px] leading-relaxed text-wine-800">
                {line}
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyNote>
          Nothing stands out yet in this range. Add a few tasks with due dates
          and log a focus session, then come back to see what the numbers
          notice.
        </EmptyNote>
      )}

      <Tiles
        className="mt-4"
        items={[
          { label: 'Notes', value: extra.notes, hint: 'in your notes' },
          { label: 'Photos', value: extra.images, hint: 'in motivation' },
          { label: 'Quotes', value: extra.quotes, hint: 'saved lines' },
          { label: 'Range', value: `${data.days}d`, hint: rangeHint },
        ]}
      />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-wine-600/15 bg-wine-600/[0.05] px-4 py-3">
        <p className="min-w-0 flex-1 text-[10px] leading-relaxed text-wine-600">
          These observations are generated locally from your own data for the
          selected range. They are not stored or uploaded.
        </p>
        {onExport && (
          <button
            type="button"
            onClick={onExport}
            className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-full border border-wine-600/25 bg-white/50 px-3.5 py-2 text-[11px] font-semibold text-wine-800 transition-colors hover:bg-white/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50"
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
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
        )}
      </div>
    </>
  )
}
