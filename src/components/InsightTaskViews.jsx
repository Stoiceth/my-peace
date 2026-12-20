import { parseDateKey } from '../hooks/useTasks'
import {
  BigRing,
  DetailBars,
  DetailSection,
  EmptyNote,
  Hero,
  Notice,
  PRIORITY_META,
  StatusChip,
  Tiles,
  formatDay,
  formatMinutes,
  formatPercent,
  formatSessionTime,
  formatSpokenMinutes,
  longestRun,
  plural,
  shortDate,
} from './insightUi'

export function CompletedDetail({ data }) {
  const {
    days,
    completed,
    created,
    activeDays,
    series,
    dueDone,
    dueInRange,
    completedTasksInRange = [],
  } = data
  const perDay = days ? completed / days : 0
  const net = created - completed
  const best = [...series].sort((a, b) => b.completed - a.completed)[0]
  const bestHas = best && best.completed > 0
  let notice

  if (!completed) {
    notice = created
      ? `No tasks were checked off in this range yet. ${plural(created, 'task')} arrived - finish one small thing to open the count.`
      : 'No tasks were created or completed in this range yet. Add one small task and check it off to begin.'
  } else {
    const balance =
      created > completed
        ? ` ${plural(created - completed, 'more task')} arrived than you finished, so the open list grew by ${created - completed}.`
        : created === completed
          ? ' Creation and completion are perfectly balanced.'
          : ` You finished ${plural(completed - created, 'more task')} than you added.`
    notice = `You completed ${plural(completed, 'task')} across ${plural(days, 'day')}, about ${perDay.toFixed(1)} a day.${balance}${
      bestHas
        ? ` ${formatDay(best.key)} was your busiest day with ${plural(best.completed, 'completed task')}.`
        : ''
    }`
  }

  return (
    <>
      <Hero
        value={completed}
        suffix={completed === 1 ? 'task completed' : 'tasks completed'}
        caption={`${created} created \u00b7 ${activeDays} of ${days} active days`}
        note="Anything checked off in this range counts, even if it was created earlier."
      />
      <Notice>{notice}</Notice>
      <Tiles
        className="mt-4"
        items={[
          { label: 'Created', value: created, hint: 'in this range' },
          {
            label: 'Completed',
            value: completed,
            hint: `avg ${perDay.toFixed(1)}/day`,
          },
          {
            label: 'Net change',
            value: `${net > 0 ? '+' : ''}${net}`,
            hint:
              net > 0 ? 'list grew' : net < 0 ? 'list shrank' : 'balanced',
            tone: net > 0 ? 'text-amber-700' : 'text-wine-900',
          },
          {
            label: 'Due done',
            value: `${dueDone}/${dueInRange}`,
            hint: 'tasks due in range',
          },
        ]}
      />

      <DetailSection
        title="Completed each day"
        meta={series[0]?.days > 1 ? 'per week' : 'per day'}
      >
        <DetailBars
          entries={series}
          field="completed"
          unit="completed"
        />
      </DetailSection>

      <DetailSection
        title="Completed in this range"
        meta={plural(completedTasksInRange.length, 'task')}
      >
        {completedTasksInRange.length ? (
          <>
            <ul className="space-y-1.5">
              {completedTasksInRange.slice(0, 8).map((task) => {
                const priority = PRIORITY_META[task.priority]
                return (
                  <li
                    key={task.id}
                    className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/35 px-3.5 py-2.5"
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-wine-600/12 text-wine-700"
                    >
                      <svg
                        className="h-2.5 w-2.5"
                        viewBox="0 0 10 10"
                        fill="none"
                      >
                        <path
                          d="M1.5 5.2 4 7.6 8.5 2.4"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium text-wine-900">
                        {task.title}
                      </span>
                      <span className="mt-0.5 block text-[10px] text-wine-500">
                        {formatDay(task.key)}
                      </span>
                    </span>
                    {task.priority && task.priority !== 'none' && priority && (
                      <span className="flex-shrink-0 rounded-full border border-white/60 bg-white/40 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-wine-600">
                        {priority.short}
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
            {completedTasksInRange.length > 8 && (
              <p className="mt-2 text-center text-[10px] text-wine-500">
                + {completedTasksInRange.length - 8} more completed tasks in
                this range
              </p>
            )}
          </>
        ) : (
          <EmptyNote>
            Nothing completed yet in this range. Your finished tasks will
            gather here.
          </EmptyNote>
        )}
      </DetailSection>
    </>
  )
}

export function FocusDetail({ data, chartSeries }) {
  const {
    days,
    focusMinutes,
    focusSessions,
    focusSessionsInRange = [],
    series,
  } = data
  const total = Math.round(focusMinutes)
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  const perDay = days ? total / days : 0
  const perSession = focusSessions ? total / focusSessions : 0
  const longest = focusSessionsInRange.reduce(
    (best, session) => Math.max(best, session.minutes || 0),
    0
  )
  const bestDay = [...series].sort((a, b) => b.focus - a.focus)[0]
  const bestHas = bestDay && bestDay.focus > 0
  const focusDays = series.filter((entry) => entry.focus > 0).length
  const notice =
    total === 0
      ? 'No focus minutes are logged in this range yet. Open Study Hub, set the timer for 25 minutes, and your first session will appear here with its hours and minutes.'
      : `You logged ${formatSpokenMinutes(total)} of focus (${total} ${
          total === 1 ? 'minute' : 'minutes'
        }) across ${plural(focusSessions, 'session')} in this range. That is ${formatMinutes(perDay)} a day, ${formatMinutes(perSession)} per session, and ${formatSpokenMinutes(longest)} in your longest sitting.${
          bestHas
            ? ` ${formatDay(bestDay.key)} held the most focus at ${formatMinutes(bestDay.focus)}.`
            : ''
        }`
  const bucketDays = chartSeries?.[0]?.days || 1

  return (
    <>
      <Hero
        value={formatMinutes(total)}
        caption={`${total} ${total === 1 ? 'minute' : 'minutes'} in total \u00b7 ${plural(focusSessions, 'session')}`}
        note={
          total >= 60
            ? `That is ${plural(hours, 'full hour')}${
                minutes ? ` and ${plural(minutes, 'extra minute')}` : ''
              } of focused time.`
            : total > 0
              ? 'Every minute of focus is counted here.'
              : 'No focus minutes logged yet.'
        }
      />
      <Notice>{notice}</Notice>
      <Tiles
        className="mt-4"
        items={[
          {
            label: 'Hours',
            value: `${hours}h`,
            hint: hours ? `${hours * 60} min` : 'under an hour',
          },
          {
            label: 'Minutes',
            value: `${minutes}m`,
            hint: 'left after hours',
          },
          {
            label: 'Sessions',
            value: focusSessions,
            hint: `avg ${formatMinutes(perSession)} each`,
          },
          {
            label: 'Daily average',
            value: formatMinutes(perDay),
            hint: `over ${plural(days, 'day')}`,
          },
          { label: 'Total minutes', value: total, hint: 'exact total' },
          {
            label: 'Longest session',
            value: longest ? formatMinutes(longest) : '0m',
            hint: 'single sitting',
          },
          {
            label: 'Best focus day',
            value: bestHas ? shortDate(bestDay.key) : '\u2014',
            hint: bestHas ? formatMinutes(bestDay.focus) : 'no sessions yet',
            small: true,
          },
          {
            label: 'Focus days',
            value: focusDays,
            hint: `of ${plural(days, 'day')}`,
          },
        ]}
      />

      <DetailSection
        title="Focus minutes over time"
        meta={bucketDays > 1 ? 'per week' : 'per day'}
      >
        <DetailBars
          entries={chartSeries || series}
          field="focus"
          tone="focus"
          unit="minutes"
        />
      </DetailSection>

      <DetailSection
        title="Sessions in this range"
        meta={plural(focusSessions, 'session')}
      >
        {focusSessionsInRange.length ? (
          <>
            <ul className="space-y-1.5">
              {focusSessionsInRange.slice(0, 10).map((session) => (
                <li
                  key={session.id}
                  className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/35 px-3.5 py-2.5"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-800"
                  >
                    <svg
                      className="h-3.5 w-3.5"
                      viewBox="0 0 16 16"
                      fill="none"
                    >
                      <circle
                        cx="8"
                        cy="8"
                        r="5.7"
                        stroke="currentColor"
                        strokeWidth="1.4"
                      />
                      <path
                        d="M8 5v3.3l2.1 1.3"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium text-wine-900">
                      {session.title}
                    </span>
                    <span className="mt-0.5 block text-[10px] text-wine-500">
                      {formatDay(session.key)} ·{' '}
                      {formatSessionTime(session.endedAt)}
                    </span>
                  </span>
                  <span className="flex-shrink-0 rounded-full bg-amber-500/15 px-2.5 py-1 text-[10px] font-semibold tabular-nums text-amber-900">
                    {formatMinutes(session.minutes)}
                  </span>
                </li>
              ))}
            </ul>
            {focusSessionsInRange.length > 10 && (
              <p className="mt-2 text-center text-[10px] text-wine-500">
                + {focusSessionsInRange.length - 10} more sessions in this
                range
              </p>
            )}
          </>
        ) : (
          <EmptyNote>
            No focus sessions in this range yet. Start one in Study Hub and it
            will be listed here with its exact minutes.
          </EmptyNote>
        )}
      </DetailSection>
    </>
  )
}

export function CompletionDetail({ data }) {
  const {
    rate,
    dueDone,
    dueInRange,
    dueTasksInRange = [],
    open,
    overdue,
    dueToday,
    highPriority,
  } = data
  const ringValue = rate === null ? 0 : rate
  const remaining = Math.max(0, dueInRange - dueDone)
  let notice

  if (rate === null) {
    notice = `No tasks were due inside this range, so a due-date completion rate is not available yet. The live snapshot below shows where your ${plural(open, 'open task')} stand right now.`
  } else {
    const tone =
      rate >= 80
        ? 'That is a strong rhythm - keep protecting time for the important few.'
        : rate >= 50
          ? 'More than half landed. A few smaller deadlines could lift this higher.'
          : 'Less than half of what came due was finished. Try trimming each day to the essentials.'
    const overdueLine = overdue
      ? ` ${plural(overdue, 'task')} ${overdue === 1 ? 'is' : 'are'} overdue right now and need a new date.`
      : ''
    notice = `${plural(dueDone, 'task')} of ${plural(dueInRange, 'task')} due in this range ${
      dueDone === 1 ? 'was' : 'were'
    } completed \u2014 ${rate}%. ${tone}${overdueLine}`
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-5">
        <BigRing value={ringValue} label={rate === null ? '\u2014' : `${rate}%`} />
        <div className="min-w-0 flex-1">
          <p className="font-serif text-4xl font-semibold leading-none text-wine-900">
            {rate === null ? '\u2014' : `${rate}%`}
          </p>
          <p className="mt-2 text-sm font-medium text-wine-800">
            {rate === null
              ? 'No due tasks in this range'
              : `${dueDone} of ${dueInRange} due tasks completed`}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-wine-600">
            Completed on time within the selected range.
          </p>
        </div>
      </div>
      <Notice>{notice}</Notice>
      <Tiles
        className="mt-4"
        items={[
          {
            label: 'Due in range',
            value: dueInRange,
            hint: 'tasks with a deadline',
          },
          {
            label: 'Completed',
            value: dueDone,
            hint: 'of those due tasks',
          },
          {
            label: 'Not completed',
            value: remaining,
            hint: remaining ? 'still open or missed' : 'all clear',
          },
          {
            label: 'Overdue now',
            value: overdue,
            hint: overdue ? 'needs rescheduling' : 'nothing late',
            tone: overdue ? 'text-red-700' : 'text-wine-900',
          },
        ]}
      />

      <DetailSection title="Right now" meta="live snapshot">
        <Tiles
          items={[
            { label: 'Open now', value: open, hint: 'all open tasks' },
            {
              label: 'Overdue',
              value: overdue,
              hint: 'past due date',
              tone: overdue ? 'text-red-700' : 'text-wine-900',
            },
            { label: 'Due today', value: dueToday, hint: "on today's list" },
            {
              label: 'High priority',
              value: highPriority,
              hint: 'open and high',
            },
          ]}
        />
      </DetailSection>

      <DetailSection
        title="Tasks due in this range"
        meta={plural(dueInRange, 'task')}
      >
        {dueTasksInRange.length ? (
          <>
            <ul className="space-y-1.5">
              {dueTasksInRange.slice(0, 10).map((task) => {
                const priority = PRIORITY_META[task.priority]
                return (
                  <li
                    key={task.id}
                    className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/35 px-3.5 py-2.5"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium text-wine-900">
                        {task.title}
                      </span>
                      <span className="mt-0.5 block text-[10px] text-wine-500">
                        Due {formatDay(task.dueDate)}
                        {task.priority && task.priority !== 'none' && priority
                          ? ` \u00b7 ${priority.short} priority`
                          : ''}
                      </span>
                    </span>
                    <StatusChip
                      tone={
                        task.completed
                          ? 'done'
                          : task.overdue
                            ? 'overdue'
                            : 'open'
                      }
                    >
                      {task.completed
                        ? 'Done'
                        : task.overdue
                          ? 'Overdue'
                          : 'Open'}
                    </StatusChip>
                  </li>
                )
              })}
            </ul>
            {dueTasksInRange.length > 10 && (
              <p className="mt-2 text-center text-[10px] text-wine-500">
                + {dueTasksInRange.length - 10} more due tasks in this range
              </p>
            )}
          </>
        ) : (
          <EmptyNote>
            No tasks were due in this range. When deadlines land here, each one
            will show whether it was finished.
          </EmptyNote>
        )}
      </DetailSection>

      <p className="mt-3 text-[10px] leading-relaxed text-wine-500">
        Completion rate is tasks completed divided by all tasks due in the
        selected range. Overdue and right-now counts always reflect today.
      </p>
    </>
  )
}

export function StreakDetail({ data }) {
  const { series, days, streak, activeDays } = data
  const isActive = (entry) => entry.completed > 0 || entry.focus > 0
  const longest = longestRun(series, isActive)
  const quietDays = Math.max(0, days - activeDays)
  const activeEntries = series.filter(isActive)
  const recentActive = [...activeEntries].reverse().slice(0, 8)
  const columns = days <= 7 ? 7 : days <= 30 ? 10 : 15

  let notice
  if (streak >= 3) {
    notice = `A ${streak}-day streak is a real rhythm. Keep it warm - one small completed task or a short focus session keeps the chain alive.`
  } else if (streak > 0) {
    notice = `You have shown up ${streak} ${streak === 1 ? 'day' : 'days'} in a row. One more active day builds the chain.`
  } else if (activeDays > 0) {
    notice = `You were active on ${plural(activeDays, 'day')} in this range, with a best run of ${plural(longest, 'day')}. Today is a fresh chance to begin again.`
  } else {
    notice =
      'No active days yet in this range. Complete a task or finish a focus session and the streak begins.'
  }

  return (
    <>
      <Hero
        value={`${streak} ${streak === 1 ? 'day' : 'days'}`}
        caption={`Current streak \u00b7 ${activeDays} of ${days} active days`}
        note="A day turns active when you complete a task or finish a focus session. Today can still be young."
      />
      <Notice>{notice}</Notice>
      <Tiles
        className="mt-4"
        items={[
          { label: 'Current streak', value: `${streak}d`, hint: 'right now' },
          { label: 'Longest in range', value: `${longest}d`, hint: 'best run' },
          {
            label: 'Active days',
            value: `${activeDays}/${days}`,
            hint: `${formatPercent(activeDays, days)}% of range`,
          },
          {
            label: 'Quiet days',
            value: quietDays,
            hint: quietDays ? 'room to begin again' : 'not a single one',
          },
        ]}
      />

      <DetailSection title="Day by day" meta="filled = active">
        <div className="rounded-2xl border border-white/60 bg-white/30 p-3.5">
          <div
            className="grid gap-1 sm:gap-1.5"
            style={{
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            }}
          >
            {series.map((entry) => {
              const active = isActive(entry)
              const dayNum = parseDateKey(entry.key).getDate()
              const bits = []
              if (entry.completed) bits.push(`${plural(entry.completed, 'task')} done`)
              if (entry.focus) bits.push(`${formatMinutes(entry.focus)} focus`)
              return (
                <span
                  key={entry.key}
                  title={`${formatDay(entry.key)}: ${active ? bits.join(' \u00b7 ') : 'quiet day'}`}
                  className={`flex aspect-square items-center justify-center rounded-[6px] text-[9px] font-semibold tabular-nums ${
                    active
                      ? 'bg-wine-600/85 text-cream-100'
                      : 'bg-wine-600/[0.07] text-wine-500'
                  }`}
                >
                  {dayNum}
                </span>
              )
            })}
          </div>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[9px] uppercase tracking-[0.12em] text-wine-400">
            <span>{shortDate(series[0]?.key)}</span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[3px] bg-wine-600/[0.07]" />
              quiet
              <span className="ml-2 h-2.5 w-2.5 rounded-[3px] bg-wine-600/85" />
              active
            </span>
            <span>{shortDate(series[series.length - 1]?.key)}</span>
          </div>
        </div>
      </DetailSection>

      <DetailSection
        title="Recent active days"
        meta={plural(activeDays, 'active day')}
      >
        {recentActive.length ? (
          <>
            <ul className="space-y-1.5">
              {recentActive.map((entry) => (
                <li
                  key={entry.key}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/60 bg-white/35 px-3.5 py-2.5 text-xs"
                >
                  <span className="font-medium text-wine-900">
                    {formatDay(entry.key)}
                  </span>
                  <span className="flex flex-wrap items-center justify-end gap-1.5 text-[10px] text-wine-600">
                    {entry.completed > 0 && (
                      <span className="rounded-full bg-wine-600/10 px-2 py-0.5 font-semibold">
                        {plural(entry.completed, 'task')} done
                      </span>
                    )}
                    {entry.focus > 0 && (
                      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-900">
                        {formatMinutes(entry.focus)} focus
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
            {activeEntries.length > 8 && (
              <p className="mt-2 text-center text-[10px] text-wine-500">
                + {activeEntries.length - 8} more active days in this range
              </p>
            )}
          </>
        ) : (
          <EmptyNote>
            No active days yet. Finish a task or a focus session to start the
            streak.
          </EmptyNote>
        )}
      </DetailSection>
    </>
  )
}

export function TasksCompletedDetail({ data, chartSeries }) {
  const { completed, created, series, days, activeDays } = data
  const entries = chartSeries || series
  const bucketDays = entries[0]?.days || 1
  const unitWord = bucketDays > 1 ? 'week' : 'day'
  const best = [...entries].sort((a, b) => b.completed - a.completed)[0]
  const bestHas = best && best.completed > 0
  const zeroBuckets = entries.filter((entry) => !entry.completed).length
  const topDays = [...series]
    .filter((entry) => entry.completed > 0)
    .sort((a, b) => b.completed - a.completed)
    .slice(0, 5)
  const maxTop = Math.max(1, ...topDays.map((entry) => entry.completed))
  const bestLabel = bestHas
    ? bucketDays > 1
      ? `${shortDate(best.label)} \u2013 ${shortDate(best.key)}`
      : formatDay(best.key)
    : ''
  const notice = completed
    ? `You averaged ${(completed / days).toFixed(1)} completed tasks a day across ${plural(days, 'day')}.${
        bestHas
          ? ` The strongest ${unitWord} was ${bestLabel} with ${plural(best.completed, 'completion')}.`
          : ''
      } ${zeroBuckets} of ${entries.length} ${unitWord}s had no completions.`
    : `No completions to chart yet in this range.${
        created
          ? ` ${plural(created, 'task')} ${created === 1 ? 'was' : 'were'} created - pick the smallest one and check it off.`
          : ' Add a task to begin.'
      }`

  return (
    <>
      <Hero
        value={completed}
        caption={`${completed === 1 ? 'Task' : 'Tasks'} completed \u00b7 ${created} created`}
        note={`${activeDays} of ${days} days had a completed task or focus session.`}
      />
      <Notice>{notice}</Notice>
      <Tiles
        className="mt-4"
        items={[
          { label: 'Completed', value: completed, hint: 'in this range' },
          {
            label: `Best ${unitWord}`,
            value: bestHas ? best.completed : 0,
            hint: bestHas ? bestLabel : 'no completions yet',
            small: true,
          },
          {
            label: 'Daily average',
            value: (completed / days).toFixed(1),
            hint: 'tasks per day',
          },
          {
            label: 'Quiet buckets',
            value: `${zeroBuckets}/${entries.length}`,
            hint: `${unitWord}s with none`,
          },
        ]}
      />

      <DetailSection
        title="Tasks completed over time"
        meta={`per ${unitWord}`}
      >
        <DetailBars
          entries={entries}
          field="completed"
          unit="completed"
        />
      </DetailSection>

      <DetailSection title="Most productive days" meta="top 5">
        {topDays.length ? (
          <ul className="space-y-2">
            {topDays.map((entry) => (
              <li key={entry.key} className="flex items-center gap-3 text-xs">
                <span className="w-24 flex-shrink-0 text-wine-700">
                  {formatDay(entry.key)}
                </span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-wine-600/10">
                  <div
                    className="h-full rounded-full bg-wine-600/75"
                    style={{
                      width: `${Math.max(
                        6,
                        Math.round((entry.completed / maxTop) * 100)
                      )}%`,
                    }}
                  />
                </div>
                <span className="w-6 flex-shrink-0 text-right font-semibold tabular-nums text-wine-800">
                  {entry.completed}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyNote>
            No completed tasks in this range yet, so there are no top days to
            show.
          </EmptyNote>
        )}
      </DetailSection>
    </>
  )
}
