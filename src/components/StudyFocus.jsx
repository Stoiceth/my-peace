import { formatStudyMinutes, formatStudyWhen } from '../lib/study'
import { EmptyState, ProgressBar, SubjectChip } from './StudyBits'

function plural(count) {
  return count === 1 ? '' : 's'
}

export function StudyStats({ overview }) {
  const stats = [
    {
      label: 'Today',
      value: formatStudyMinutes(overview.todayMinutes),
      hint: `${overview.todaySessions} session${plural(overview.todaySessions)}`,
    },
    {
      label: 'This week',
      value: formatStudyMinutes(overview.weekMinutes),
      hint: `${overview.weekSessions} session${plural(overview.weekSessions)}`,
    },
    {
      label: 'Study streak',
      value: overview.streakDays
        ? `${overview.streakDays} day${plural(overview.streakDays)}`
        : '0 days',
      hint: overview.streakDays ? 'keep the lamp lit' : 'start with today',
    },
    {
      label: 'All time',
      value: formatStudyMinutes(overview.totalMinutes),
      hint: `${overview.totalSessions} session${plural(overview.totalSessions)}`,
    },
  ]

  return (
    <section className="glass fx-stagger mb-6 rounded-[1.75rem] p-4 sm:p-5">
      <div className="fx-stagger grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-white/60 bg-white/35 px-3.5 py-3"
          >
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-wine-600">
              {stat.label}
            </p>
            <p className="mt-1.5 font-serif text-2xl font-semibold leading-none text-wine-900">
              {stat.value}
            </p>
            <p className="mt-1.5 text-[10px] text-wine-500">{stat.hint}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export function StudyFocusDetails({ overview, sessions, subjects }) {
  const recent = [...sessions]
    .sort((a, b) => String(b.endedAt).localeCompare(String(a.endedAt)))
    .slice(0, 6)

  return (
    <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
      <section className="glass fx-stagger min-w-0 rounded-[1.75rem] p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold leading-none text-wine-900">
              Weekly goals
            </h2>
            <p className="mt-1.5 text-xs text-wine-700">
              Sessions by subject this week.
            </p>
          </div>
          {subjects.length > 0 && (
            <span className="rounded-full border border-white/60 bg-white/40 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-wine-700">
              {subjects.length} subject{plural(subjects.length)}
            </span>
          )}
        </div>

        {subjects.length === 0 ? (
          <EmptyState
            className="mt-4"
            title="No subjects yet."
            hint="Add one in Plan to set weekly goals."
          />
        ) : (
          <ul className="fx-stagger mt-4 space-y-3">
            {overview.bySubject.map((row, index) => (
              <li key={row.id}>
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <SubjectChip
                      subject={{ name: row.name, color: row.color.id }}
                    />
                  </div>
                  <span className="flex-shrink-0 text-[11px] font-medium tabular-nums text-wine-600">
                    {row.sessions}/{row.targetSessions} session
                    {plural(row.targetSessions)} ·{' '}
                    {formatStudyMinutes(row.minutes)}
                  </span>
                </div>
                <ProgressBar
                  className="mt-2"
                  value={row.sessions}
                  max={row.targetSessions}
                  color={row.color.hex}
                  delay={index * 45}
                />
              </li>
            ))}
            {overview.otherMinutes > 0 && (
              <li className="text-[10px] text-wine-500">
                Other focus this week: {formatStudyMinutes(overview.otherMinutes)}{' '}
                ({overview.otherSessions} session
                {plural(overview.otherSessions)})
              </li>
            )}
          </ul>
        )}
      </section>

      <section className="glass fx-stagger min-w-0 rounded-[1.75rem] p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold leading-none text-wine-900">
              Recent sessions
            </h2>
            <p className="mt-1.5 text-xs text-wine-700">
              Your latest quiet stretches.
            </p>
          </div>
          {overview.streakDays > 0 && (
            <span className="rounded-full border border-white/60 bg-white/40 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-wine-700">
              {overview.streakDays}-day streak
            </span>
          )}
        </div>

        {recent.length === 0 ? (
          <EmptyState
            className="mt-4"
            title="No sessions yet."
            hint="Start with a small one above."
          />
        ) : (
          <ul className="fx-stagger mt-4 space-y-2">
            {recent.map((session) => {
              const title =
                session.taskTitle ||
                (session.subjectName
                  ? `Study ${session.subjectName}`
                  : 'Open focus')
              return (
                <li
                  key={session.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/60 bg-white/35 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-wine-900">
                      {title}
                    </p>
                    <p className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-wine-500">
                      {formatStudyWhen(session.endedAt)} ·{' '}
                      {new Date(session.endedAt).toLocaleTimeString(undefined, {
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <span className="flex-shrink-0 rounded-full bg-wine-600/10 px-2 py-1 text-[10px] font-semibold text-wine-700">
                    {session.minutes}m
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
